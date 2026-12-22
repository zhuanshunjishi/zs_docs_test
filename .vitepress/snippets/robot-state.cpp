#include <atomic>
#include <chrono>
#include <iostream>
#include <memory>
#include <thread>
#include "robot_sdk/dog_handler.hpp"

struct StateReader final : robot_sdk::IDogDataCallback {
  std::atomic<bool> received{false};

  void OnRobotStateData(const robot_sdk::RobotState&) override {
    received.store(true);
  }
};

int main(int argc, char* argv[]) {
  if (argc != 3) {
    std::cerr << "Usage: " << argv[0] << " <robot_ip> <port>\n";
    return 1;
  }

  robot_sdk::SDKClient client;
  auto dog = client.GetDogHandler();
  auto reader = std::make_shared<StateReader>();
  dog->SetDataCallback(reader);

  if (auto ec = client.Connect(argv[1], argv[2], true)) {
    std::cerr << "Connect: " << ec.message() << '\n';
    return 1;
  }

  using namespace std::chrono_literals;
  const auto deadline = std::chrono::steady_clock::now() + 5s;
  while (!reader->received.load() && std::chrono::steady_clock::now() < deadline) {
    std::this_thread::sleep_for(100ms);
  }
  const bool received = reader->received.load();
  std::cout << (received ? "RobotState received\n" : "RobotState timeout\n");
  if (auto ec = client.Disconnect(true)) {
    std::cerr << "Disconnect: " << ec.message() << '\n';
    return 1;
  }
  return received ? 0 : 1;
}

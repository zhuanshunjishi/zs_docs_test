---
pageClass: l2-downloads
---

# Downloads

<script setup>
import { ref } from 'vue'
import Downloads from '../../l2/.vitepress/theme/Downloads.vue'

const selected = ref('')
</script>

[Product information](#products) [User guides](#guides) [Mechanical drawings](#drawings) [CAD and URDF models](#models) [Repositories](#repositories) [GenisDog](#genisdog)

<Downloads group="filters" v-model="selected" />

## Product information {#products}

<Downloads group="products" v-model="selected" />

## User guides {#guides}

<Downloads group="guides" v-model="selected" />

## Mechanical drawings {#drawings}

<Downloads group="drawings" v-model="selected" />

## CAD and URDF models {#models}

<div v-if="!selected || selected === 'L2'">

> The geometry in `l2-exterior-model.stp` has wheels. Verify the model and mounting holes before designing a payload for the point-foot L2.

</div>

<Downloads group="models" v-model="selected" />

## Repositories {#repositories}

<Downloads group="repositories" />

## GenisDog {#genisdog}

For L2 and L2-W, open the [GenisDog download page](https://p1iscu6mj28.feishu.cn/drive/folder/VlZffrW1il5Capdvy7yc4Sg7nqg?from=from_copylink) on an Android phone. The G12 controller supplied with L2-W Ultra comes with GenisDog installed. See [First Use](./11-first-use.md#install-genisdog) for installation and activation.

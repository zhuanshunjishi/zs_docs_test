---
pageClass: l1-downloads
---

# Downloads

<script setup>
import { computed, ref } from 'vue'
import Downloads from '../../l1/.vitepress/theme/Downloads.vue'

const selected = ref('')
const showMaker = computed(() => !selected.value || selected.value === 'L1 Maker')
const showModels = computed(() => selected.value !== 'L1 Maker')
</script>

<p>
  <a v-if="showMaker" href="#maker">L1 Maker documents</a>
  <a v-if="showModels" href="#models">Models and drawings</a>
  <a href="#repositories">Repositories</a>
</p>

<Downloads group="filters" v-model="selected" />

<div v-if="showMaker">

## L1 Maker documents {#maker}

<Downloads group="maker" v-model="selected" />

</div>

<div v-if="showModels">

## Models and drawings {#models}

<Downloads group="models" v-model="selected" />

</div>

## Repositories {#repositories}

Open a repository on GitHub or copy the clone command into a terminal. To download a snapshot from GitHub, choose **Code → Download ZIP**.

<Downloads group="repositories" />

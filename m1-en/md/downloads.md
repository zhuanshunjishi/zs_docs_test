---
pageClass: m1-downloads
---

# Downloads

<script setup>
import { ref } from 'vue'
import Downloads from '../../m1/.vitepress/theme/Downloads.vue'

const selected = ref('')
</script>

[Product information](#products) [User guides](#guides) [Models and drawings](#models) [Repositories](#repositories)

<Downloads group="filters" v-model="selected" />

## Product information {#products}

<Downloads group="products" v-model="selected" />

## User guides {#guides}

<Downloads group="guides" v-model="selected" />

## Models and drawings {#models}

<div v-if="!selected || selected === 'M1'">

Before designing a payload, check the dimensions, mounting space, and load limits. Use the STP model to check clearance. See the [expansion compartment](./03-system-components-and-hardware-interfaces.md#expansion-compartment) for connector locations.

</div>

<Downloads group="models" v-model="selected" />

## Repositories {#repositories}

<Downloads group="repositories" />

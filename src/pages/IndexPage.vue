<template>
  <q-page class="row items-center justify-evenly">
    <pre>{{JSON.stringify(sheet, null, 4)}}</pre>
  </q-page>
</template>

<script setup lang="ts">

// Stats base del jugador que va aumentando en base a la experiencia ganada
// no puede contener ninguna formula
import { usePj } from 'src/composables/usePj';

const stats = {
  resistencia: 1,
  destreza: 1,
  fuerza: 1,
  percepcion: 1,

  vida_actual: 10,
  aguante_actual: 10,

  atletismo: 1,
  supervivencia: 1,
}

const modifiers = [
  {
    type: 'object',
    nombre: "Zapatos",
    descripcion: "Un zapato",
    effects: {
      atletismo: "+2",
    },
  }
]

const sheet = usePj(stats, modifiers)
</script>

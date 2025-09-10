<template>
  <v-main class="d-flex justify-center align-center fill-height flex-column">
    <!-- Mensagem personalizada -->
    <v-text class="text-h4 mb-4">
      Bem-vindo, {{ userInfo.sub }}!
    </v-text>

    <!-- Mostrar mais infos se tiver no token -->
    <v-card class="pa-6" max-width="400" elevation="4">
      <v-card-text>
        <div v-if="userInfo.email"><strong>Email:</strong> {{ userInfo.email }}</div>
        <div v-if="userInfo.role"><strong>Função:</strong> {{ userInfo.role }}</div>
        <div><strong>Token expira em:</strong> {{ formattedExpiration }}</div>
      </v-card-text>
    </v-card>

    <!-- Botão de logout -->
    <v-btn class="mt-10" color="error" @click="logout">Logout</v-btn>
  </v-main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import router from './router';

const userInfo = ref({});

// Função para decodificar JWT
const parseJwt = (token) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return {};
  }
};

// Computed para mostrar expiração formatada
const formattedExpiration = computed(() => {
  if (!userInfo.value.exp) return "Desconhecido";
  const date = new Date(userInfo.value.exp * 1000); // exp vem em segundos
  return date.toLocaleString("pt-BR");
});

// Logout
const logout = () => {
  localStorage.removeItem('token');
  router.push('/');
};

onMounted(() => {
  const token = localStorage.getItem("token");
  if (token) {
    userInfo.value = parseJwt(token);
  }
});
</script>
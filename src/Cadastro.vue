<template>
  <v-app>
    <v-container 
      class="d-flex justify-center align-center fill-height"
    >
      <v-card class="pa-6 w-33 rounded-lg d-flex align-center flex-column">
        <v-card-title class="text-h4">Cadastro</v-card-title>
        <v-text-field
          class="w-100"
          label="Nome"
          type="text"
          v-model="nome"
        ></v-text-field>
        <v-text-field
          class="w-100"
          label="Email"
          type="text"
          v-model="email"
        ></v-text-field>
        <v-text-field 
          class="w-100"
          label="Senha" 
          type="password" 
          v-model="senha"
        ></v-text-field>
        <v-card-actions class="flex-column">
          <v-btn class="mb-2" block @click="criarConta()">Criar conta</v-btn>
          <v-btn href="" class="text-blue text-caption" variant="text" to="/">
            Ja tem conta? Entrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-container>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import router from './router';

const nome = ref("")
const email = ref("")
const senha = ref("")

const criarConta = async () => {
  try{
    await axios.post('http://localhost:8080/usuario/cadastro', {
    nome: nome.value,
    email: email.value,
    senha: senha.value
  });
  console.log("Conta criada:", { nome: nome.value, email: email.value, senha: senha.value });
  alert('Conta criada com sucesso! Você pode fazer login agora.');
  router.push('/');

  }catch (error) {
    console.error('Erro ao criar conta:', error);
    alert('Erro ao criar conta. Verifique os dados e tente novamente.');
  }
}

</script>
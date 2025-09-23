<template>
  <v-app>
    <v-container 
      class="d-flex justify-center align-center fill-height"
    >
      <v-card class="pa-6 w-33 rounded-lg d-flex align-center flex-column">
        <v-card-title class="text-h4">Login</v-card-title>
        <v-text-field
          class="w-100"
          label="Nome"
          type="text"
          v-model="nome"
        ></v-text-field>
        <v-text-field 
          class="w-100"
          label="Senha" 
          type="password" 
          v-model="senha"
        ></v-text-field>
        <v-card-actions class="flex-column">
          <v-btn class="mb-2" block @click="fazerLogin()">Entrar</v-btn>
          <!-- <v-btn class="mb-2" to="/cadastro" block>Cadastrar</v-btn>
          <v-btn href="#" class="text-blue text-caption" variant="text">
            Esqueci minha senha
          </v-btn> -->
        </v-card-actions>
      </v-card>
    </v-container>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import router from './router';
import { da } from 'vuetify/locale';

const nome = ref("")
const senha = ref("")

const fazerLogin = async () => {
  try {
    const response = await axios.post('http://localhost:8080/auth/login', {
      username: nome.value,
      password: senha.value
    });

    const dados = response.data;
    localStorage.setItem('token', dados.token);
    localStorage.setItem('id', dados.id);
    console.log(dados.id);
    
    if(dados.role === 'ADMIN') {
      router.push('/admin');
    }
    else if(dados.role === 'ENGENHARIA'){
      router.push('/engenharia');
    } 
    else {
      router.push('/home');
    }
  } catch (error) {
    alert('Login ou senha incorretos.');
  }
}; 

</script>
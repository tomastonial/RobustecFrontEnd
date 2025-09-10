<template>
  <v-main>
    <v-app-bar>
      <v-app-bar-title>PAINEL ADMIN</v-app-bar-title>
      <v-btn @click="logout" class="ml-auto">
        <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
        LOGOUT
      </v-btn>
    </v-app-bar>

    <v-card class="ma-4">
      <v-card-title class="d-flex align-center">
        <span>Lista de Usuários</span>
        <v-spacer></v-spacer>

        <!-- NOVO USUÁRIO -->
        <v-btn color="primary" class="mr-2" @click="abrirDialogCriar">
          <v-icon class="mr-2 mt-1">mdi-account-plus</v-icon>
          Novo Usuário
        </v-btn>

        <v-btn @click="listarUsuarios" :loading="carregando">
          <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
          REFRESH
        </v-btn>
      </v-card-title>

      <v-card-text>
        <v-list v-if="usuarios.length">
          <v-list-item
            v-for="usuario in usuarios"
            :key="usuario.id"
            :title="usuario.nome"
            :subtitle="usuario.email"
          >
            <template #append>
              <v-chip class="mr-2" size="small" :color="usuario.cargo === 'ADMIN' ? 'primary' : ''" variant="tonal">
                {{ (usuario.cargo ?? usuario.role ?? 'USUARIO').toString().toUpperCase() }}
              </v-chip>

              <v-btn density="comfortable" variant="text" @click="abrirDialogEditar(usuario)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>

              <v-btn
                density="comfortable"
                variant="text"
                :disabled="deletandoId === usuario.id"
                :loading="deletandoId === usuario.id"
                @click="excluirUsuario(usuario.id)"
              >
                <v-icon color="red">mdi-delete</v-icon>
              </v-btn>
            </template>
          </v-list-item>
        </v-list>

        <v-alert
          v-else
          type="info"
          variant="tonal"
          title="Nada por aqui"
          text="Nenhum usuário encontrado."
        />
      </v-card-text>
    </v-card>

    <!-- DIALOG CRIAR USUÁRIO -->
    <v-dialog v-model="dialogCriar" persistent max-width="520">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-account-plus</v-icon>
          Novo Usuário
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogCriar" :disabled="criando">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formCriarRef" v-model="formCriarValido">
            <v-text-field
              v-model="formCriar.nome"
              label="Nome"
              :rules="[rules.obrigatorio]"
              prepend-inner-icon="mdi-account"
              clearable
            />
            <v-text-field
              v-model="formCriar.email"
              label="E-mail"
              type="email"
              :rules="[rules.obrigatorio, rules.email]"
              prepend-inner-icon="mdi-email"
              clearable
            />
            <v-select
              v-model="formCriar.cargo"
              :items="cargosDisponiveis"
              label="Cargo"
              :rules="[rules.obrigatorio]"
              prepend-inner-icon="mdi-badge-account-horizontal"
              hint="Escolha o nível de acesso"
              persistent-hint
            />
            <v-text-field
              v-model="formCriar.senha"
              label="Senha"
              type="password"
              :rules="[rules.obrigatorio, rules.senhaMin]"
              prepend-inner-icon="mdi-lock"
              clearable
            />
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogCriar" :disabled="criando">Cancelar</v-btn>
          <v-btn color="primary" @click="salvarCriacao" :loading="criando" :disabled="!formCriarValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Criar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- DIALOG EDITAR USUÁRIO -->
    <v-dialog v-model="dialogEditar" persistent max-width="520">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-account-edit</v-icon>
          Editar Usuário
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogEditar" :disabled="salvando">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formEditarRef" v-model="formEditarValido">
            <v-text-field
              v-model="form.nome"
              label="Nome"
              :rules="[rules.obrigatorio]"
              prepend-inner-icon="mdi-account"
              clearable
            />
            <v-text-field
              v-model="form.email"
              label="E-mail"
              type="email"
              :rules="[rules.obrigatorio, rules.email]"
              prepend-inner-icon="mdi-email"
              clearable
            />
            <v-select
              v-model="form.cargo"
              :items="cargosDisponiveis"
              label="Cargo"
              :rules="[rules.obrigatorio]"
              prepend-inner-icon="mdi-badge-account-horizontal"
              hint="Escolha o nível de acesso"
              persistent-hint
            />
            <v-text-field
              v-model="form.senha"
              label="Senha (opcional)"
              type="password"
              prepend-inner-icon="mdi-lock"
              hint="Se deixar vazio, a senha atual permanece."
              persistent-hint
              clearable
            />
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogEditar" :disabled="salvando">Cancelar</v-btn>
          <v-btn color="primary" @click="salvarEdicao" :loading="salvando" :disabled="!formEditarValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snack.visivel" :color="snack.cor" timeout="2500">
      {{ snack.msg }}
    </v-snackbar>
  </v-main>
</template>

<script setup>
import axios from 'axios'
import { ref, onMounted } from 'vue'
import router from './router'

const usuarios = ref([])
const carregando = ref(false)
const deletandoId = ref(null)

const snack = ref({ visivel: false, msg: '', cor: 'success' })
const notify = (msg, cor = 'success') => (snack.value = { visivel: true, msg, cor })

const cargosDisponiveis = ['ADMIN', 'USUARIO']

/* ===== LISTA ===== */
const listarUsuarios = async () => {
  const token = localStorage.getItem('token')
  try {
    carregando.value = true
    const res = await axios.get('http://localhost:8080/usuario', {
      headers: { Authorization: `Bearer ${token}` },
    })
    usuarios.value = res.data
  } catch (err) {
    console.error('Erro ao listar usuários:', err)
    notify('Erro ao listar usuários', 'error')
  } finally {
    carregando.value = false
  }
}

/* ===== DELETE ===== */
const excluirUsuario = async (id) => {
  const token = localStorage.getItem('token')
  if (!window.confirm('Tem certeza que deseja excluir este usuário?')) return
  try {
    deletandoId.value = id
    await axios.delete(`http://localhost:8080/usuario/delete/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    notify('Usuário excluído com sucesso 🎯')
    await listarUsuarios()
  } catch (err) {
    console.error('Erro ao excluir usuário:', err)
    notify('Erro ao excluir usuário', 'error')
  } finally {
    deletandoId.value = null
  }
}

/* ===== CRIAR ===== */
const dialogCriar = ref(false)
const criando = ref(false)
const formCriarRef = ref(null)
const formCriarValido = ref(false)
const formCriar = ref({
  nome: '',
  email: '',
  cargo: 'USUARIO',
  senha: '',
})

const abrirDialogCriar = () => {
  dialogCriar.value = true
}

const fecharDialogCriar = () => {
  dialogCriar.value = false
  formCriar.value = { nome: '', email: '', cargo: 'USUARIO', senha: '' }
  formCriarRef.value?.resetValidation?.()
}

const salvarCriacao = async () => {
  const token = localStorage.getItem('token')
  const ok = await formCriarRef.value?.validate()
  if (!ok || ok.valid === false) return

  const payload = {
    nome: formCriar.value.nome,
    email: formCriar.value.email,
    cargo: formCriar.value.cargo,
    senha: formCriar.value.senha,
  }

  try {
    criando.value = true
    await axios.post('http://localhost:8080/usuario', payload, {
      headers: { Authorization: `Bearer ${token}` },
    })
    notify('Usuário criado com sucesso ✅')
    await listarUsuarios()
    fecharDialogCriar()
  } catch (err) {
    console.error('Erro ao criar usuário:', err)
    notify('Erro ao criar usuário', 'error')
  } finally {
    criando.value = false
  }
}

/* ===== EDITAR ===== */
const dialogEditar = ref(false)
const salvando = ref(false)
const formEditarRef = ref(null)
const formEditarValido = ref(false)
const usuarioAtualId = ref(null)
const form = ref({ nome: '', email: '', cargo: 'USUARIO', senha: '' })

const abrirDialogEditar = (usuario) => {
  usuarioAtualId.value = usuario.id
  form.value = {
    nome: usuario.nome ?? '',
    email: usuario.email ?? '',
    cargo: (usuario.cargo ?? usuario.role ?? 'USUARIO').toString().toUpperCase(),
    senha: '',
  }
  if (!cargosDisponiveis.includes(form.value.cargo)) form.value.cargo = 'USUARIO'
  dialogEditar.value = true
}

const fecharDialogEditar = () => {
  dialogEditar.value = false
  usuarioAtualId.value = null
  form.value = { nome: '', email: '', cargo: 'USUARIO', senha: '' }
  formEditarRef.value?.resetValidation?.()
}

const salvarEdicao = async () => {
  const token = localStorage.getItem('token')
  const ok = await formEditarRef.value?.validate()
  if (!ok || ok.valid === false) return

  const payload = {
    nome: form.value.nome,
    email: form.value.email,
    cargo: form.value.cargo,
  }
  if (form.value.senha?.trim()) payload.senha = form.value.senha

  try {
    salvando.value = true
    await axios.put(
      `http://localhost:8080/usuario/update/${usuarioAtualId.value}`,
      payload,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    notify('Usuário atualizado com sucesso ✅')
    await listarUsuarios()
    fecharDialogEditar()
  } catch (err) {
    console.error('Erro ao atualizar usuário:', err)
    notify('Erro ao atualizar usuário', 'error')
  } finally {
    salvando.value = false
  }
}

/* ===== REGRAS, LOGOUT, INIT ===== */
const rules = {
  obrigatorio: (v) => !!v || 'Campo obrigatório',
  email: (v) => /.+@.+\..+/.test(v) || 'E-mail inválido',
  senhaMin: (v) => (v && v.length >= 6) || 'Mínimo de 6 caracteres',
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/')
}

onMounted(() => listarUsuarios())
</script>

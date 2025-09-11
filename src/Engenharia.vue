<template>
  <v-main>
    <v-app-bar>
      <v-app-bar-title>ÁREA DA ENGENHARIA – PRODUTOS</v-app-bar-title>
      <v-btn @click="logout" class="ml-auto">
        <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
        LOGOUT
      </v-btn>
    </v-app-bar>

    <v-card class="ma-4">
      <v-card-title class="d-flex align-center">
        <span>Lista de Produtos</span>
        <v-spacer></v-spacer>

        <!-- NOVO PRODUTO -->
        <v-btn color="primary" class="mr-2" @click="abrirDialogCriar">
          <v-icon class="mr-2 mt-1">mdi-plus-box</v-icon>
          Novo Produto
        </v-btn>

        <v-btn @click="listarProdutos" :loading="carregando">
          <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
          REFRESH
        </v-btn>
      </v-card-title>

      <v-card-text>
        <v-text-field
          v-model="busca"
          label="Buscar por código, tipo ou base"
          prepend-inner-icon="mdi-magnify"
          class="mb-4"
          clearable
        />

        <v-list v-if="produtosFiltrados.length">
          <v-list-item
            v-for="p in produtosFiltrados"
            :key="p.id || p.codigo"
          >
            <template #title>
              <div class="d-flex align-center gap-2">
                <strong>{{ p.codigo }}</strong>
                <v-chip size="x-small" variant="tonal">{{ p.base }}</v-chip>
                <v-chip size="x-small" variant="tonal">{{ p.tipo_acionamento }}</v-chip>
              </div>
            </template>
            <template #subtitle>
              <div class="text-caption">
                Cap. Estática: {{ p.capacidade_estatica }} | Cap. Trabalho: {{ p.capacidade_trabalho }} | Redução: {{ p.reducao }} | Curso (mm): {{ p.curso_mm }}
              </div>
            </template>

            <template #append>
              <v-btn density="comfortable" variant="text" @click="abrirDialogEditar(p)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
              <v-btn
                density="comfortable"
                variant="text"
                :disabled="deletandoId === (p.id || p.codigo)"
                :loading="deletandoId === (p.id || p.codigo)"
                @click="excluirProduto(p.id || p.codigo)"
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
          text="Nenhum produto encontrado."
        />
      </v-card-text>
    </v-card>

    <!-- DIALOG CRIAR PRODUTO -->
    <v-dialog v-model="dialogCriar" persistent max-width="720">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-plus-box</v-icon>
          Novo Produto
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogCriar" :disabled="criando">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formCriarRef" v-model="formCriarValido">
            <div class="d-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">
              <v-text-field v-model="formCriar.codigo" label="Código" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="formCriar.capacidade_estatica" label="Capacidade Estática" type="number" prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="formCriar.capacidade_trabalho" label="Capacidade de Trabalho" type="number" prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="formCriar.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-text-field v-model="formCriar.tipo_acionamento" label="Tipo de Acionamento" prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="formCriar.bucha_fixacao_altura" label="Bucha Fixação Altura" prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="formCriar.curso_mm" label="Curso (mm)" type="number" prepend-inner-icon="mdi-ruler-square" />
              <v-text-field v-model="formCriar.tipo_bucha" label="Tipo de Bucha" prepend-inner-icon="mdi-shape" />
              <v-text-field
                v-model="formCriar.bucha_avulsa"
                label="Bucha Avulsa"
                prepend-inner-icon="mdi-shape"
                clearable
               />
              <v-text-field v-model="formCriar.base" label="Base" prepend-inner-icon="mdi-archive" />
            </div>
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

    <!-- DIALOG EDITAR PRODUTO -->
    <v-dialog v-model="dialogEditar" persistent max-width="720">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-pencil-box</v-icon>
          Editar Produto
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogEditar" :disabled="salvando">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formEditarRef" v-model="formEditarValido">
            <div class="d-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">
              <v-text-field v-model="form.codigo" label="Código" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="form.capacidade_estatica" label="Capacidade Estática" type="number" prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="form.capacidade_trabalho" label="Capacidade de Trabalho" type="number" prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="form.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-text-field v-model="form.tipo_acionamento" label="Tipo de Acionamento" prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="form.bucha_fixacao_altura" label="Bucha Fixação Altura" prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="form.curso_mm" label="Curso (mm)" type="number" prepend-inner-icon="mdi-ruler-square" />
              <v-text-field v-model="form.tipo_bucha" label="Tipo de Bucha" prepend-inner-icon="mdi-shape" />
              <v-select :items="['SIM','NAO']" v-model="form.bucha_avulsa" label="Bucha Avulsa" prepend-inner-icon="mdi-check-circle" />
              <v-text-field v-model="form.base" label="Base" prepend-inner-icon="mdi-archive" />
            </div>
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
import { ref, computed, onMounted } from 'vue'
import router from './router'

const produtos = ref([])
const carregando = ref(false)
const deletandoId = ref(null)
const busca = ref('')

const snack = ref({ visivel: false, msg: '', cor: 'success' })
const notify = (msg, cor = 'success') => (snack.value = { visivel: true, msg, cor })

const produtosFiltrados = computed(() => {
  if (!busca.value?.trim()) return produtos.value
  const q = busca.value.toLowerCase()
  return produtos.value.filter(p =>
    String(p.codigo || '').toLowerCase().includes(q) ||
    String(p.tipo_acionamento || '').toLowerCase().includes(q) ||
    String(p.base || '').toLowerCase().includes(q)
  )
})

/* ===== LISTA ===== */
const listarProdutos = async () => {
  const token = localStorage.getItem('token')
  try {
    carregando.value = true
    const res = await axios.get('http://localhost:8080/produto', {
      headers: { Authorization: `Bearer ${token}` },
    })
    produtos.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
  } catch (err) {
    console.error('Erro ao listar produtos:', err)
    notify('Erro ao listar produtos', 'error')
  } finally {
    carregando.value = false
  }
}

/* ===== DELETE ===== */
const excluirProduto = async (id) => {
  const token = localStorage.getItem('token')
  if (!window.confirm('Tem certeza que deseja excluir este produto?')) return
  try {
    deletandoId.value = id
    await axios.delete(`http://localhost:8080/produto/delete/${id}` ,{
      headers: { Authorization: `Bearer ${token}` },
    })
    notify('Produto excluído com sucesso 🎯')
    await listarProdutos()
  } catch (err) {
    console.error('Erro ao excluir produto:', err)
    notify('Erro ao excluir produto', 'error')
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
  codigo: '',
  capacidade_estatica: '',
  capacidade_trabalho: '',
  reducao: '',
  tipo_acionamento: '',
  bucha_fixacao_altura: '',
  curso_mm: '',
  tipo_bucha: '',
  bucha_avulsa: 'NAO',
  base: '',
})

const abrirDialogCriar = () => { dialogCriar.value = true }

const fecharDialogCriar = () => {
  dialogCriar.value = false
  formCriar.value = {
    codigo: '', capacidade_estatica: '', capacidade_trabalho: '', reducao: '',
    tipo_acionamento: '', bucha_fixacao_altura: '', curso_mm: '', tipo_bucha: '', bucha_avulsa: 'NAO', base: ''
  }
  formCriarRef.value?.resetValidation?.()
}

const salvarCriacao = async () => {
  const token = localStorage.getItem('token')
  const ok = await formCriarRef.value?.validate()
  if (!ok || ok.valid === false) return

  const payload = { ...formCriar.value }

  try {
    criando.value = true
    await axios.post('http://localhost:8080/produto/cadastro', payload, {
      headers: { Authorization: `Bearer ${token}` },
    })
    notify('Produto criado com sucesso ✅')
    await listarProdutos()
    fecharDialogCriar()
  } catch (err) {
    console.error('Erro ao criar produto:', err)
    notify('Erro ao criar produto', 'error')
  } finally {
    criando.value = false
  }
}

/* ===== EDITAR ===== */
const dialogEditar = ref(false)
const salvando = ref(false)
const formEditarRef = ref(null)
const formEditarValido = ref(false)
const produtoAtualId = ref(null)
const form = ref({
  codigo: '',
  capacidade_estatica: '',
  capacidade_trabalho: '',
  reducao: '',
  tipo_acionamento: '',
  bucha_fixacao_altura: '',
  curso_mm: '',
  tipo_bucha: '',
  bucha_avulsa: 'NAO',
  base: '',
})

const abrirDialogEditar = (p) => {
  produtoAtualId.value = p.id || p.codigo
  form.value = {
    codigo: p.codigo ?? '',
    capacidade_estatica: p.capacidade_estatica ?? '',
    capacidade_trabalho: p.capacidade_trabalho ?? '',
    reducao: p.reducao ?? '',
    tipo_acionamento: p.tipo_acionamento ?? '',
    bucha_fixacao_altura: p.bucha_fixacao_altura ?? '',
    curso_mm: p.curso_mm ?? '',
    tipo_bucha: p.tipo_bucha ?? '',
    bucha_avulsa: (p.bucha_avulsa ?? 'NAO').toString().toUpperCase() === 'SIM' ? 'SIM' : 'NAO',
    base: p.base ?? '',
  }
  dialogEditar.value = true
}

const fecharDialogEditar = () => {
  dialogEditar.value = false
  produtoAtualId.value = null
  form.value = {
    codigo: '', capacidade_estatica: '', capacidade_trabalho: '', reducao: '',
    tipo_acionamento: '', bucha_fixacao_altura: '', curso_mm: '', tipo_bucha: '', bucha_avulsa: 'NAO', base: ''
  }
  formEditarRef.value?.resetValidation?.()
}

const salvarEdicao = async () => {
  const token = localStorage.getItem('token')
  const ok = await formEditarRef.value?.validate()
  if (!ok || ok.valid === false) return

  const payload = { ...form.value }

  try {
    salvando.value = true
    await axios.put(
      `http://localhost:8080/produto/${produtoAtualId.value}`,
      payload,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    notify('Produto atualizado com sucesso ✅')
    await listarProdutos()
    fecharDialogEditar()
  } catch (err) {
    console.error('Erro ao atualizar produto:', err)
    notify('Erro ao atualizar produto', 'error')
  } finally {
    salvando.value = false
  }
}

/* ===== REGRAS, LOGOUT, INIT ===== */
const rules = {
  obrigatorio: (v) => !!v || 'Campo obrigatório',
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/')
}

onMounted(() => listarProdutos())
</script>

<style scoped>
.d-grid { display: grid; }
</style>

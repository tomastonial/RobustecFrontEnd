<template>
  <v-main>
    <v-app-bar>
      <v-app-bar-title>ÁREA DA ENGENHARIA – PRODUTOS</v-app-bar-title>
      <v-btn @click="logout" class="ml-auto white--text" color="error" variant="outlined">
        <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
        LOGOUT
      </v-btn>
    </v-app-bar>

    <v-card class="ma-4">
      <v-card-title class="d-flex align-center">
        <span>Lista de Produtos</span>
        <v-spacer></v-spacer>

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
        <v-text-field v-model="busca" label="Buscar por código, tipo ou base" prepend-inner-icon="mdi-magnify"
          class="mb-4" clearable />

        <v-row v-if="produtosFiltrados.length" dense>
          <v-col v-for="p in produtosFiltrados" :key="p.id || p.codigo" cols="12" sm="6" md="4">
            <v-card class="product-card h-100">
              <v-img :src="p._imgError ? placeholderImg : resolverImagem(p.url_imagem)" aspect-ratio="1" cover
                @error="p._imgError = true">
                <template #placeholder>
                  <div style="height:100%; display:flex; align-items:center; justify-content:center">
                    <span v-if="!p.url_imagem">Sem imagem</span>
                  </div>
                </template>
              </v-img>

              <v-card-item>
                <div class="d-flex align-center justify-space-between">
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ p.codigo || 'Sem código' }}
                  </div>
                  <div class="d-flex align-center gap-1">
                    <v-chip size="x-small" variant="tonal">{{ p.base || '—' }}</v-chip>
                    <v-chip size="x-small" variant="tonal">{{ p.tipo_acionamento || '—' }}</v-chip>
                  </div>
                </div>
                <div class="text-caption mt-1">
                  Cap. Estática: {{ p.capacidade_estatica ?? '—' }}<br>
                  Cap. Trabalho: {{ p.capacidade_trabalho ?? '—' }}<br>
                  Redução: {{ p.reducao ?? '—' }} | Curso: {{ p.curso_mm ?? '—' }} mm
                </div>
              </v-card-item>

              <v-card-actions class="pt-0">
                <v-btn density="comfortable" variant="tonal" @click="abrirDialogEditar(p)">
                  <v-icon class="mr-1">mdi-pencil</v-icon>
                  Editar
                </v-btn>

                <v-spacer />

                <v-btn density="comfortable" variant="text" :disabled="deletandoId === (p.id || p.codigo)"
                  :loading="deletandoId === (p.id || p.codigo)" @click="excluirProduto(p.id || p.codigo)">
                  <v-icon color="red">mdi-delete</v-icon>
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>

        <v-alert v-else type="info" variant="tonal" title="Nada por aqui" text="Nenhum produto encontrado." />
      </v-card-text>
    </v-card>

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
              <v-select v-model="formCriar.categoria" :items="['Linha Pesada', 'Linha Agrícola']" label="Categoria"
                prepend-inner-icon="mdi-tag-multiple" />
              <v-text-field v-model="formCriar.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="formCriar.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="formCriar.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="formCriar.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-text-field v-model="formCriar.tipo_acionamento" label="Tipo de Acionamento"
                prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="formCriar.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="formCriar.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-text-field v-model="formCriar.tipo_bucha" label="Tipo de Bucha" prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="formCriar.bucha_avulsa" label="Bucha Avulsa" prepend-inner-icon="mdi-shape"
                clearable />
              <v-text-field v-model="formCriar.base" label="Base" prepend-inner-icon="mdi-archive" />
              <v-file-input v-model="arquivoCriar" label="Imagem do produto" accept="image/*"
                prepend-inner-icon="mdi-image" :rules="[rules.obrigatorio]" show-size />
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

              <v-select v-model="form.categoria" :items="['Linha Pesada', 'Linha Agrícola']" label="Categoria"
                prepend-inner-icon="mdi-tag-multiple" />
              <v-text-field v-model="form.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="form.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="form.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="form.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-text-field v-model="form.tipo_acionamento" label="Tipo de Acionamento"
                prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="form.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="form.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-text-field v-model="form.tipo_bucha" label="Tipo de Bucha" prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="form.bucha_avulsa" label="Bucha Avulsa" prepend-inner-icon="mdi-check-circle" />
              <v-text-field v-model="form.base" label="Base" prepend-inner-icon="mdi-archive" />
              <v-file-input v-model="arquivoEditar" label="Nova imagem (opcional)" accept="image/*"
                prepend-inner-icon="mdi-image" show-size />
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
const carregandoProdutos = ref(false)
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

const placeholderImg =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#f5f5f5" offset="0"/>
        <stop stop-color="#e9ecef" offset="1"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <g fill="#b0b0b0" font-family="Arial, Helvetica, sans-serif" text-anchor="middle">
      <text x="50%" y="50%" font-size="28" dy="-8">Foto do produto</text>
    </g>
  </svg>`)

/* ===== LISTA ===== */
const API = 'http://localhost:8080'

const arquivoCriar = ref(null)
const arquivoEditar = ref(null)

const resolverImagem = (nome) =>
  nome ? `${API}/imagens/${encodeURIComponent(nome)}` : '/no-image.png'

const listarProdutos = async () => {
  const token = localStorage.getItem('token')
  try {
    carregandoProdutos.value = true
    const res = await axios.get('http://localhost:8080/produto', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = Array.isArray(res.data) ? res.data : (res.data?.content || [])

    produtos.value = data.map(p => ({
      ...p,
      imagem_url: resolverImagem(p.url_imagem),
    }))
  } catch (err) {
    console.error('Erro ao listar produtos:', err)
    notify('Erro ao listar produtos', 'error')
  } finally {
    carregandoProdutos.value = false
  }
}

/* ===== DELETE ===== */
const excluirProduto = async (id) => {
  const token = localStorage.getItem('token')
  if (!window.confirm('Tem certeza que deseja excluir este produto?')) return
  try {
    deletandoId.value = id
    await axios.delete(`http://localhost:8080/produto/delete/${id}`, {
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

const getSingleFile = (val) => {
  if (!val) return null
  return Array.isArray(val) ? (val.length ? val[0] : null) : val
}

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
  bucha_avulsa: '',
  base: '',
  url_imagem: '',
  categoria: ''
})

const abrirDialogCriar = () => { dialogCriar.value = true }

const fecharDialogCriar = () => {
  dialogCriar.value = false
  formCriar.value = {
    codigo: '', capacidade_estatica: '', capacidade_trabalho: '', reducao: '',
    tipo_acionamento: '', bucha_fixacao_altura: '', curso_mm: '', tipo_bucha: '',
    bucha_avulsa: '', base: '', url_imagem: '', categoria: ''
  }
  arquivoCriar.value = null
  formCriarRef.value?.resetValidation?.()
}

const salvarCriacao = async () => {
  const token = localStorage.getItem('token')
  const ok = await formCriarRef.value?.validate()
  if (!ok || ok.valid === false) return

  const file = getSingleFile(arquivoCriar.value)
  if (!file) {
    notify('Selecione uma imagem do produto', 'error')
    return
  }

  const dados = formCriar?.value ?? formCriar
  const fd = new FormData()
  Object.entries(dados).forEach(([k, v]) => fd.append(k, v == null ? '' : String(v)))
  fd.append('file', file)

  try {
    criando.value = true
    await axios.post('http://localhost:8080/produto/cadastro', fd, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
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
  bucha_avulsa: '',
  base: '',
  url_imagem: '',
  categoria: ''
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
    bucha_avulsa: p.bucha_avulsa ?? '',
    base: p.base ?? '',
    url_imagem: p.url_imagem ?? '',
    categoria: p.categoria ?? ''
  }
  dialogEditar.value = true
}

const fecharDialogEditar = () => {
  dialogEditar.value = false
  produtoAtualId.value = null
  form.value = {
    codigo: '', capacidade_estatica: '', capacidade_trabalho: '', reducao: '',
    tipo_acionamento: '', bucha_fixacao_altura: '', curso_mm: '', tipo_bucha: '',
    bucha_avulsa: '', base: '', url_imagem: '', categoria: ''
  }
  arquivoEditar.value = null
  formEditarRef.value?.resetValidation?.()
}

const salvarEdicaoProduto = async () => {
  const token = localStorage.getItem('token')
  const ok = await formEditarProdutoRef.value?.validate()
  if (!ok || ok.valid === false) return

  const dados = formProduto?.value ?? formProduto
  const file = getSingleFile(arquivoEdicao?.value)

  try {
    salvandoProduto.value = true

    if (file) {
      const fd = new FormData()
      Object.entries(dados).forEach(([k, v]) => {
        if (k !== 'url_imagem') fd.append(k, v == null ? '' : String(v))
      })
      fd.append('file', file)

      await axios.put(
        `http://localhost:8080/produto/${produtoAtualId.value}`,
        fd,
        {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        }
      )
    } else {
      const { url_imagem, ...payload } = dados
      await axios.put(
        `http://localhost:8080/produto/${produtoAtualId.value}`,
        payload,
        {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        }
      )
    }

    notify('Produto atualizado com sucesso ✅')
    await listarProdutos()
    fecharDialogEditarProduto()
  } catch (err) {
    console.error('Erro ao atualizar produto:', err)
    notify('Erro ao atualizar produto', 'error')
  } finally {
    salvandoProduto.value = false
  }
}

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
.d-grid {
  display: grid;
}

.product-card {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
}

.product-card .v-card-item {
  padding-top: 12px;
  padding-bottom: 8px;
}

.gap-1 {
  gap: 6px;
}
</style>

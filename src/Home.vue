<template>
  <v-main>
    <v-app-bar>
      <v-app-bar-title>
        Olá, {{ perfil?.nome || 'Usuário' }} 👋
      </v-app-bar-title>

      <v-btn-toggle
        v-model="aba"
        class="ml-6"
        variant="outlined"
        density="comfortable"
        mandatory
      >
        <v-btn value="produtos">
          <v-icon class="mr-1">mdi-package-variant</v-icon>
          Produtos
        </v-btn>
        <v-btn value="perfil">
          <v-icon class="mr-1">mdi-account</v-icon>
          Meu Perfil
        </v-btn>
      </v-btn-toggle>

      <v-spacer />

      <v-btn @click="logout" class="ml-auto">
        <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
        LOGOUT
      </v-btn>
    </v-app-bar>

    <v-container class="py-4">

      <!-- ======== ABA PRODUTOS ======== -->
      <v-card v-if="aba === 'produtos'">
        <v-card-title class="d-flex align-center">
          <span>Produtos</span>
          <v-spacer></v-spacer>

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

          <v-row v-if="produtosFiltrados.length" dense>
            <v-col
              v-for="p in produtosFiltrados"
              :key="p.id || p.codigo"
              cols="12" sm="6" md="4"
            >
              <v-card class="product-card h-100" @click="abrirDetalhe(p)" hover>
                <v-img
                  :src="p.imagem_url || placeholderImg"
                  :alt="`Imagem do produto ${p.codigo || ''}`"
                  class="rounded-t-xl"
                  aspect-ratio="1"
                  cover
                >
                  <template #placeholder>
                    <div class="d-flex fill-height align-center justify-center">
                      <v-progress-circular indeterminate />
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
                    Cap. Estática: {{ p.capacidade_estatica ?? '—' }} ·
                    Cap. Trabalho: {{ p.capacidade_trabalho ?? '—' }} ·
                    Redução: {{ p.reducao ?? '—' }} ·
                    Curso: {{ p.curso_mm ?? '—' }} mm
                  </div>
                </v-card-item>
              </v-card>
            </v-col>
          </v-row>

          <v-alert
            v-else
            type="info"
            variant="tonal"
            title="Nada por aqui"
            text="Nenhum produto encontrado."
          />
        </v-card-text>
      </v-card>

      <!-- ======== ABA PERFIL ======== -->
      <v-card v-else>
        <v-card-title class="d-flex align-center">
          <span>Minhas Informações</span>
          <v-spacer />
          <v-btn @click="carregarPerfil" :loading="carregandoPerfil">
            <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
            Atualizar
          </v-btn>
        </v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-list>
                <v-list-item>
                  <v-list-item-title class="font-weight-bold">Nome</v-list-item-title>
                  <v-list-item-subtitle>{{ perfil?.nome || '—' }}</v-list-item-subtitle>
                </v-list-item>
                <v-list-item>
                  <v-list-item-title class="font-weight-bold">E-mail</v-list-item-title>
                  <v-list-item-subtitle>{{ perfil?.email || '—' }}</v-list-item-subtitle>
                </v-list-item>
                <v-list-item>
                  <v-list-item-title class="font-weight-bold">Cargo</v-list-item-title>
                  <v-list-item-subtitle>{{ (perfil?.cargo ?? perfil?.role ?? 'USUARIO').toString().toUpperCase() }}</v-list-item-subtitle>
                </v-list-item>
              </v-list>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-container>

    <!-- ======== DETALHE DO PRODUTO (DIALOG) ======== -->
    <v-dialog v-model="dialogDetalhe" max-width="960">
      <v-card>
        <v-card-title class="d-flex align-center">
          <div class="text-subtitle-1 font-weight-bold">
            {{ produtoSelecionado?.codigo || 'Produto' }}
          </div>
          <v-spacer/>
          <v-chip size="small" variant="tonal" class="mr-1">{{ produtoSelecionado?.base || '—' }}</v-chip>
          <v-chip size="small" variant="tonal">{{ produtoSelecionado?.tipo_acionamento || '—' }}</v-chip>
          <v-btn icon variant="text" @click="dialogDetalhe=false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-img
                :src="produtoSelecionado?.imagem_url || placeholderImg"
                :alt="`Imagem do produto ${produtoSelecionado?.codigo || ''}`"
                aspect-ratio="1"
                cover
                class="rounded-lg"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-table density="comfortable">
                <tbody>
                  <tr><th class="text-left">Código</th><td>{{ produtoSelecionado?.codigo || '—' }}</td></tr>
                  <tr><th class="text-left">Base</th><td>{{ produtoSelecionado?.base || '—' }}</td></tr>
                  <tr><th class="text-left">Tipo de Acionamento</th><td>{{ produtoSelecionado?.tipo_acionamento || '—' }}</td></tr>
                  <tr><th class="text-left">Cap. Estática</th><td>{{ produtoSelecionado?.capacidade_estatica ?? '—' }}</td></tr>
                  <tr><th class="text-left">Cap. Trabalho</th><td>{{ produtoSelecionado?.capacidade_trabalho ?? '—' }}</td></tr>
                  <tr><th class="text-left">Redução</th><td>{{ produtoSelecionado?.reducao ?? '—' }}</td></tr>
                  <tr><th class="text-left">Curso (mm)</th><td>{{ produtoSelecionado?.curso_mm ?? '—' }}</td></tr>
                  <tr><th class="text-left">Bucha Fixação Altura</th><td>{{ produtoSelecionado?.bucha_fixacao_altura ?? '—' }}</td></tr>
                  <tr><th class="text-left">Tipo de Bucha</th><td>{{ produtoSelecionado?.tipo_bucha ?? '—' }}</td></tr>
                  <tr><th class="text-left">Bucha Avulsa</th><td>{{ (produtoSelecionado?.bucha_avulsa ?? 'NAO').toString().toUpperCase() }}</td></tr>
                </tbody>
              </v-table>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn color="primary" variant="tonal" @click="dialogDetalhe=false">
            Fechar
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
import { useRoute } from 'vue-router'
import router from './router'

const route = useRoute()

/* ===== ABA ===== */
const aba = ref('produtos') // 'produtos' | 'perfil'

/* ===== PERFIL DO USUÁRIO ===== */
const perfil = ref(null)
const carregandoPerfil = ref(false)

/* Helper: descobre o ID do usuário */
const getCurrentUserId = () => {
  // 1) pela rota /usuario/:id
  const paramId = route.params?.id
  if (paramId) return String(paramId)

  // 2) pelo localStorage (salva no login)
  const storedId = localStorage.getItem('id')
  if (storedId) return storedId

  return null
}

const carregarPerfil = async () => {
  const token = localStorage.getItem('token')
  const id = getCurrentUserId()
  if (!id) {
    console.error('ID do usuário não encontrado. Passe via rota ou salve no localStorage.')
    notify('Não foi possível identificar o usuário 😕', 'error')
    return
  }
  try {
    carregandoPerfil.value = true
    const res = await axios.get(`http://localhost:8080/usuario/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    perfil.value = res.data
  } catch (err) {
    console.error('Erro ao carregar perfil:', err)
    notify('Erro ao carregar perfil', 'error')
  } finally {
    carregandoPerfil.value = false
  }
}

/* ===== PRODUTOS ===== */
const produtos = ref([])
const carregando = ref(false)
const busca = ref('')
const dialogDetalhe = ref(false)
const produtoSelecionado = ref(null)

const produtosFiltrados = computed(() => {
  if (!busca.value?.trim()) return produtos.value
  const q = busca.value.toLowerCase()
  return produtos.value.filter(p =>
    String(p.codigo || '').toLowerCase().includes(q) ||
    String(p.tipo_acionamento || '').toLowerCase().includes(q) ||
    String(p.base || '').toLowerCase().includes(q)
  )
})

const abrirDetalhe = (p) => {
  produtoSelecionado.value = p
  dialogDetalhe.value = true
}

const listarProdutos = async () => {
  console.log(localStorage.getItem('id'));
  
  const token = localStorage.getItem('token')
  try {
    carregando.value = true
    const res = await axios.get('http://localhost:8080/produto', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = Array.isArray(res.data) ? res.data : (res.data?.content || [])
    produtos.value = data.map(p => ({ imagem_url: '', ...p })) // garante imagem_url
  } catch (err) {
    console.error('Erro ao listar produtos:', err)
    notify('Erro ao listar produtos', 'error')
  } finally {
    carregando.value = false
  }
}

/* ===== UTIL ===== */
const snack = ref({ visivel: false, msg: '', cor: 'success' })
const notify = (msg, cor = 'success') => (snack.value = { visivel: true, msg, cor })

/* Placeholder caso não tenha imagem */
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

const logout = () => {
  localStorage.removeItem('token')
  router.push('/')
}

onMounted(() => {
  listarProdutos()
  carregarPerfil()
})
</script>

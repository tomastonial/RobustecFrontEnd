<template>
  <v-main>
    <v-app-bar>
      <v-app-bar-title>PAINEL ADMIN</v-app-bar-title>

      <v-btn-toggle v-model="aba" class="ml-6" variant="outlined" density="comfortable" mandatory>
        <v-btn value="produtos" class="text-white">
          <v-icon class="mr-1">mdi-package-variant</v-icon>
          Produtos
        </v-btn>
        <v-btn value="usuarios" class="text-white">
          <v-icon class="mr-1">mdi-account-group</v-icon>
          Usuários
        </v-btn>
      </v-btn-toggle>

      <v-spacer />

      <v-btn variant="outlined" class="mr-2 text-white" color="white" @click="abrirAuditoria"
        :loading="carregandoAuditoria">
        <v-icon class="mr-2 mt-1">mdi-history</v-icon>
        Auditoria
      </v-btn>

      <v-btn @click="logout" class="ml-auto white--text" color="error" variant="outlined">
        <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
        LOGOUT
      </v-btn>
    </v-app-bar>

    <v-container class="py-4">

      <!-- ======== ABA PRODUTOS ======== -->
      <v-card v-if="aba === 'produtos'" class="mb-6">
        <v-card-title class="d-flex align-center">
          <span>Produtos</span>
          <v-spacer></v-spacer>

          <v-btn color="primary" class="mr-2" @click="abrirDialogCriarProduto">
            <v-icon class="mr-2 mt-1">mdi-plus-box</v-icon>
            Novo Produto
          </v-btn>

          <v-btn @click="listarProdutos" :loading="carregandoProdutos">
            <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
            REFRESH
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-text-field v-model="buscaProduto" label="Buscar por código, tipo ou base" prepend-inner-icon="mdi-magnify"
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
                  <v-btn density="comfortable" variant="tonal" @click="abrirDialogEditarProduto(p)">
                    <v-icon class="mr-1">mdi-pencil</v-icon>
                    Editar
                  </v-btn>

                  <v-spacer />

                  <v-btn density="comfortable" variant="text" :disabled="deletandoProdutoId === (p.id || p.codigo)"
                    :loading="deletandoProdutoId === (p.id || p.codigo)" @click="excluirProduto(p.id || p.codigo)">
                    <v-icon color="red">mdi-delete</v-icon>
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>

          <v-alert v-else type="info" variant="tonal" title="Nada por aqui" text="Nenhum produto encontrado." />
        </v-card-text>
      </v-card>

      <!-- ======== ABA USUÁRIOS ======== -->
      <v-card v-else>
        <v-card-title class="d-flex align-center">
          <span>Usuários</span>
          <v-spacer></v-spacer>

          <v-btn color="primary" class="mr-2" @click="abrirDialogCriarUsuario">
            <v-icon class="mr-2 mt-1">mdi-account-plus</v-icon>
            Novo Usuário
          </v-btn>

          <v-btn @click="listarUsuarios" :loading="carregandoUsuarios">
            <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
            REFRESH
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-list v-if="usuarios.length">
            <v-list-item v-for="usuario in usuarios" :key="usuario.id" :title="usuario.nome" :subtitle="usuario.email">
              <template #append>
                <v-chip class="mr-2" size="small" :color="(usuario.cargo ?? usuario.role) === 'ADMIN' ? 'primary' : ''"
                  variant="tonal">
                  {{ (usuario.cargo ?? usuario.role ?? 'USUARIO').toString().toUpperCase() }}
                </v-chip>

                <v-btn density="comfortable" variant="text" @click="abrirDialogEditarUsuario(usuario)">
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>

                <v-btn density="comfortable" variant="text" :disabled="deletandoUsuarioId === usuario.id"
                  :loading="deletandoUsuarioId === usuario.id" @click="excluirUsuario(usuario.id)">
                  <v-icon color="red">mdi-delete</v-icon>
                </v-btn>
              </template>
            </v-list-item>
          </v-list>

          <v-alert v-else type="info" variant="tonal" title="Nada por aqui" text="Nenhum usuário encontrado." />
        </v-card-text>
      </v-card>
    </v-container>

    <!-- ====== DIALOGS PRODUTOS ====== -->
    <v-dialog v-model="dialogCriarProduto" persistent max-width="720">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-plus-box</v-icon>
          Novo Produto
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogCriarProduto" :disabled="criandoProduto">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formCriarProdutoRef" v-model="formCriarProdutoValido">
            <div class="d-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">
              <v-select v-model="formCriarProduto.categoria" label="Categoria"
                :items="['Linha Agrícola', 'Linha Pesada']" prepend-inner-icon="mdi-tag-outline" />
              <v-text-field v-model="formCriarProduto.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="formCriarProduto.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="formCriarProduto.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="formCriarProduto.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-text-field v-model="formCriarProduto.tipo_acionamento" label="Tipo de Acionamento"
                prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="formCriarProduto.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="formCriarProduto.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-text-field v-model="formCriarProduto.tipo_bucha" label="Tipo de Bucha"
                prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="formCriarProduto.bucha_avulsa" label="Bucha Avulsa" prepend-inner-icon="mdi-shape"
                clearable />
              <v-text-field v-model="formCriarProduto.base" label="Base" prepend-inner-icon="mdi-archive" />
              <v-file-input v-model="arquivo" label="Imagem do produto" accept="image/*" prepend-inner-icon="mdi-image"
                :rules="[rules.obrigatorio]" show-size />
            </div>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogCriarProduto" :disabled="criandoProduto">Cancelar</v-btn>
          <v-btn color="primary" @click="salvarCriacaoProduto" :loading="criandoProduto"
            :disabled="!formCriarProdutoValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Criar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogEditarProduto" persistent max-width="720">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-pencil-box</v-icon>
          Editar Produto
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogEditarProduto" :disabled="salvandoProduto">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formEditarProdutoRef" v-model="formEditarProdutoValido">
            <div class="d-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">

              <v-select v-model="formProduto.categoria" :items="['Linha Agrícola', 'Linha Pesada']" label="Categoria"
                prepend-inner-icon="mdi-tag-outline" />
              <v-text-field v-model="formProduto.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="formProduto.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="formProduto.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="formProduto.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-text-field v-model="formProduto.tipo_acionamento" label="Tipo de Acionamento"
                prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="formProduto.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="formProduto.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-text-field v-model="formProduto.tipo_bucha" label="Tipo de Bucha" prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="formProduto.bucha_avulsa" label="Bucha Avulsa"
                prepend-inner-icon="mdi-check-circle" />
              <v-text-field v-model="formProduto.base" label="Base" prepend-inner-icon="mdi-archive" />
              <v-file-input v-model="arquivoEdicao" label="Nova imagem (opcional)" accept="image/*"
                prepend-inner-icon="mdi-image" show-size />
            </div>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogEditarProduto" :disabled="salvandoProduto">Cancelar</v-btn>
          <v-btn color="primary" @click="salvarEdicaoProduto" :loading="salvandoProduto"
            :disabled="!formEditarProdutoValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ====== DIALOGS USUÁRIOS ====== -->
    <v-dialog v-model="dialogCriarUsuario" persistent max-width="520">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-account-plus</v-icon>
          Novo Usuário
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogCriarUsuario" :disabled="criandoUsuario">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formCriarUsuarioRef" v-model="formCriarUsuarioValido">
            <v-text-field v-model="formCriarUsuario.nome" label="Nome" :rules="[rules.obrigatorio]"
              prepend-inner-icon="mdi-account" clearable />
            <v-text-field v-model="formCriarUsuario.email" label="E-mail" type="email"
              :rules="[rules.obrigatorio, rules.email]" prepend-inner-icon="mdi-email" clearable />
            <v-select v-model="formCriarUsuario.cargo" :items="cargosDisponiveis" label="Cargo"
              :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-badge-account-horizontal"
              hint="Escolha o nível de acesso" persistent-hint />
            <v-text-field v-model="formCriarUsuario.senha" label="Senha" type="password"
              :rules="[rules.obrigatorio, rules.senhaMin]" prepend-inner-icon="mdi-lock" clearable />
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogCriarUsuario" :disabled="criandoUsuario">Cancelar</v-btn>
          <v-btn color="primary" @click="salvarCriacaoUsuario" :loading="criandoUsuario"
            :disabled="!formCriarUsuarioValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Criar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogEditarUsuario" persistent max-width="520">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-account-edit</v-icon>
          Editar Usuário
          <v-spacer />
          <v-btn icon variant="text" @click="fecharDialogEditarUsuario" :disabled="salvandoUsuario">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-form ref="formEditarUsuarioRef" v-model="formEditarUsuarioValido">
            <v-text-field v-model="formUsuario.nome" label="Nome" :rules="[rules.obrigatorio]"
              prepend-inner-icon="mdi-account" clearable />
            <v-text-field v-model="formUsuario.email" label="E-mail" type="email"
              :rules="[rules.obrigatorio, rules.email]" prepend-inner-icon="mdi-email" clearable />
            <v-select v-model="formUsuario.cargo" :items="cargosDisponiveis" label="Cargo" :rules="[rules.obrigatorio]"
              prepend-inner-icon="mdi-badge-account-horizontal" hint="Escolha o nível de acesso" persistent-hint />
            <v-text-field v-model="formUsuario.senha" label="Senha" type="password" prepend-inner-icon="mdi-lock"
              persistent-hint clearable />
          </v-form>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="fecharDialogEditarUsuario" :disabled="salvandoUsuario">Cancelar</v-btn>
          <v-btn color="primary" @click="salvarEdicaoUsuario" :loading="salvandoUsuario"
            :disabled="!formEditarUsuarioValido">
            <v-icon class="mr-2">mdi-content-save</v-icon>
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogAuditoria" max-width="900">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-history</v-icon>
          Auditoria
          <v-spacer />
          <v-btn icon variant="text" @click="dialogAuditoria = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <v-table density="comfortable">
            <thead>
              <tr>
                <th style="width:80px;">ID</th>
                <th style="width:100px;">Tipo</th>
                <th>Descrição</th>
                <th style="width:120px;">Produto</th>
                <th style="width:160px;">Usuário</th>
                <th style="width:180px;">Data</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="h in auditoria" :key="h.id">
                <td>{{ h.id }}</td>
                <td>{{ h.tipo }}</td>
                <td>{{ h.descricao }}</td>
                <td>#{{ h.id_produto ?? '—' }}</td>
                <td>{{ h.nome_usuario ?? h.id_usuario ?? '—' }}</td>
                <td>{{ formatarData(h.data) }}</td>
              </tr>
              <tr v-if="!auditoria.length && !carregandoAuditoria">
                <td colspan="6">
                  <v-alert type="info" variant="tonal" title="Nada por aqui" text="Sem registros de auditoria." />
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="listarAuditoria" :loading="carregandoAuditoria">
            <v-icon class="mr-2 mt-1">mdi-cached</v-icon>
            Atualizar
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
import { ref, computed, onMounted, watch } from 'vue'
import router from './router'
import { createGoTo } from 'vuetify/lib/composables/goto.mjs'

const aba = ref('produtos')

const snack = ref({ visivel: false, msg: '', cor: 'success' })
const notify = (msg, cor = 'success') => (snack.value = { visivel: true, msg, cor })

/** ===== PRODUTOS ===== */
const produtos = ref([])
const carregandoProdutos = ref(false)
const deletandoProdutoId = ref(null)
const buscaProduto = ref('')

const produtosFiltrados = computed(() => {
  if (!buscaProduto.value?.trim()) return produtos.value
  const q = buscaProduto.value.toLowerCase()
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

const API = 'http://localhost:8080'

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

const excluirProduto = async (id) => {
  const token = localStorage.getItem('token')
  if (!window.confirm('Tem certeza que deseja excluir este produto?')) return
  try {
    deletandoProdutoId.value = id
    await axios.delete(`http://localhost:8080/produto/delete/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    notify('Produto excluído com sucesso 🎯')
    await listarProdutos()
  } catch (err) {
    console.error('Erro ao excluir produto:', err)
    notify('Erro ao excluir produto', 'error')
  } finally {
    deletandoProdutoId.value = null
  }
}

const dialogCriarProduto = ref(false)
const dialogEditarProduto = ref(false)
const criandoProduto = ref(false)
const salvandoProduto = ref(false)
const formCriarProdutoRef = ref(null)
const formEditarProdutoRef = ref(null)
const formCriarProdutoValido = ref(false)
const formEditarProdutoValido = ref(false)
const produtoAtualId = ref(null)

const formCriarProduto = ref({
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
  arquivo: null,
  categoria: ''
})

const arquivo = ref(null)
const arquivoEdicao = ref(null)

const formProduto = ref({ ...formCriarProduto.value })

const abrirDialogCriarProduto = () => (dialogCriarProduto.value = true)
const fecharDialogCriarProduto = () => {
  dialogCriarProduto.value = false
  formCriarProduto.value = {
    codigo: '', capacidade_estatica: '', capacidade_trabalho: '', reducao: '',
    tipo_acionamento: '', bucha_fixacao_altura: '', curso_mm: '', tipo_bucha: '',
    bucha_avulsa: '', base: '', arquivo: null, categoria: ''
  }
  formCriarProdutoRef.value?.resetValidation?.()
}

const getSingleFile = (val) => {
  if (!val) return null
  return Array.isArray(val) ? (val.length ? val[0] : null) : val
}

const salvarCriacaoProduto = async () => {
  const token = localStorage.getItem('token')
  const ok = await formCriarProdutoRef.value?.validate()
  const file = getSingleFile(arquivo.value)
  if (!ok || ok.valid === false) return

  const dados = formCriarProduto?.value ?? formCriarProduto

  const fd = new FormData()
  Object.entries(dados).forEach(([k, v]) => fd.append(k, v == null ? '' : String(v)))
  fd.append('file', file)

  try {
    criandoProduto.value = true
    await axios.post('http://localhost:8080/produto/cadastro', fd, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    })
    notify('Produto criado com sucesso ✅')
    await listarProdutos?.()
    fecharDialogCriarProduto?.()
  } catch (err) {
    console.error('Erro ao criar produto:', err)
    notify('Erro ao criar produto', 'error')
  } finally {
    criandoProduto.value = false
  }
}

const abrirDialogEditarProduto = (p) => {
  produtoAtualId.value = p.id || p.codigo
  formProduto.value = {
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
    arquivo: null,
    categoria: p.categoria ?? ''
  }
  arquivoEdicao.value = null
  dialogEditarProduto.value = true
}
const fecharDialogEditarProduto = () => {
  dialogEditarProduto.value = false
  produtoAtualId.value = null
  formProduto.value = { ...formCriarProduto.value }
  arquivoEdicao.value = null
  formEditarProdutoRef.value?.resetValidation?.()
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

/** ===== USUÁRIOS ===== */
const usuarios = ref([])
const carregandoUsuarios = ref(false)
const deletandoUsuarioId = ref(null)
const cargosDisponiveis = ['ADMIN', 'USUARIO', 'ENGENHARIA']

const listarUsuarios = async () => {
  const token = localStorage.getItem('token')
  try {
    carregandoUsuarios.value = true
    const res = await axios.get('http://localhost:8080/usuario', {
      headers: { Authorization: `Bearer ${token}` },
    })
    usuarios.value = res.data
  } catch (err) {
    console.error('Erro ao listar usuários:', err)
    notify('Erro ao listar usuários', 'error')
  } finally {
    carregandoUsuarios.value = false
  }
}

const excluirUsuario = async (id) => {
  const token = localStorage.getItem('token')
  if (!window.confirm('Tem certeza que deseja excluir este usuário?')) return
  try {
    deletandoUsuarioId.value = id
    await axios.delete(`http://localhost:8080/usuario/delete/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    notify('Usuário excluído com sucesso 🎯')
    await listarUsuarios()
  } catch (err) {
    console.error('Erro ao excluir usuário:', err)
    notify('Erro ao excluir usuário', 'error')
  } finally {
    deletandoUsuarioId.value = null
  }
}

const dialogCriarUsuario = ref(false)
const dialogEditarUsuario = ref(false)
const criandoUsuario = ref(false)
const salvandoUsuario = ref(false)
const formCriarUsuarioRef = ref(null)
const formEditarUsuarioRef = ref(null)
const formCriarUsuarioValido = ref(false)
const formEditarUsuarioValido = ref(false)
const usuarioAtualId = ref(null)

const formCriarUsuario = ref({ nome: '', email: '', cargo: 'USUARIO', senha: '' })
const formUsuario = ref({ nome: '', email: '', cargo: 'USUARIO', senha: '' })

const abrirDialogCriarUsuario = () => (dialogCriarUsuario.value = true)
const fecharDialogCriarUsuario = () => {
  dialogCriarUsuario.value = false
  formCriarUsuario.value = { nome: '', email: '', cargo: 'USUARIO', senha: '' }
  formCriarUsuarioRef.value?.resetValidation?.()
}
const salvarCriacaoUsuario = async () => {
  const token = localStorage.getItem('token')
  const ok = await formCriarUsuarioRef.value?.validate()
  if (!ok || ok.valid === false) return
  try {
    criandoUsuario.value = true
    await axios.post('http://localhost:8080/usuario/cadastro', formCriarUsuario.value, {
      headers: { Authorization: `Bearer ${token}` },
    })
    notify('Usuário criado com sucesso ✅')
    await listarUsuarios()
    fecharDialogCriarUsuario()
  } catch (err) {
    console.error('Erro ao criar usuário:', err)
    notify('Erro ao criar usuário', 'error')
  } finally {
    criandoUsuario.value = false
  }
}

const abrirDialogEditarUsuario = (u) => {
  usuarioAtualId.value = u.id
  formUsuario.value = {
    nome: u.nome ?? '',
    email: u.email ?? '',
    cargo: (u.cargo ?? u.role ?? 'USUARIO').toString().toUpperCase(),
    senha: ''
  }
  if (!cargosDisponiveis.includes(formUsuario.value.cargo)) formUsuario.value.cargo = 'USUARIO'
  dialogEditarUsuario.value = true
}
const fecharDialogEditarUsuario = () => {
  dialogEditarUsuario.value = false
  usuarioAtualId.value = null
  formUsuario.value = { nome: '', email: '', cargo: 'USUARIO', senha: '' }
  formEditarUsuarioRef.value?.resetValidation?.()
}
const salvarEdicaoUsuario = async () => {
  const token = localStorage.getItem('token')
  const ok = await formEditarUsuarioRef.value?.validate()
  if (!ok || ok.valid === false) return

  const payload = {
    nome: formUsuario.value.nome,
    email: formUsuario.value.email,
    cargo: formUsuario.value.cargo,
    senha: null
  }
  if (formUsuario.value.senha?.trim()) {
    payload.senha = formUsuario.value.senha
  }
  try {
    salvandoUsuario.value = true
    await axios.put(
      `http://localhost:8080/usuario/${usuarioAtualId.value}`,
      payload,
      { headers: { Authorization: `Bearer ${token}` } },
    )
    notify('Usuário atualizado com sucesso ✅')
    await listarUsuarios()
    fecharDialogEditarUsuario()
  } catch (err) {
    console.error('Erro ao atualizar usuário:', err)
    notify('Erro ao atualizar usuário', 'error')
  } finally {
    salvandoUsuario.value = false
  }
}

const rules = {
  email: (v) => /.+@.+\..+/.test(v) || 'E-mail inválido',
  senhaMin: (v) => (v && v.length >= 6) || 'Mínimo de 6 caracteres',
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/')
}

const dialogAuditoria = ref(false)
const auditoria = ref([])
const carregandoAuditoria = ref(false)

const formatarData = (iso) => {
  if (!iso) return '—'
  try { return new Date(iso).toLocaleString() } catch { return iso }
}

const listarAuditoria = async () => {
  const token = localStorage.getItem('token')
  try {
    carregandoAuditoria.value = true
    const res = await axios.get('http://localhost:8080/historico/listar', {
      headers: { Authorization: `Bearer ${token}` },
    })
    auditoria.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
  } catch (e) {
    console.error('Erro ao listar auditoria:', e)
    notify('Erro ao listar auditoria', 'error')
  } finally {
    carregandoAuditoria.value = false
  }
}

const abrirAuditoria = async () => {
  dialogAuditoria.value = true
  await listarAuditoria()
}

onMounted(() => {
  if (aba.value === 'produtos') listarProdutos()
  else listarUsuarios()
})
watch(aba, (nova) => {
  if (nova === 'produtos') listarProdutos()
  else listarUsuarios()
})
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

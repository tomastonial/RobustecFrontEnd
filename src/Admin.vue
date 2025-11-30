<template>
  <v-dialog v-model="dialogPreview" max-width="900">
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon class="mr-2">mdi-image-multiple</v-icon>
        Imagens do produto
        <v-spacer />
        <v-btn icon variant="text" @click="dialogPreview = false"><v-icon>mdi-close</v-icon></v-btn>
      </v-card-title>

      <v-card-text>
        <v-carousel v-if="previewLista.length" v-model="previewIndex" hide-delimiters>
          <v-carousel-item v-for="(url, i) in previewLista" :key="i">
            <v-img :src="url" aspect-ratio="16/10" cover />
          </v-carousel-item>
        </v-carousel>
        <v-alert v-else type="info" variant="tonal" text="Sem imagens para este produto." />
      </v-card-text>
    </v-card>
  </v-dialog>
  <v-main>
    <v-app-bar color="primary" density="comfortable">
      <v-container class="d-flex align-center py-0">
        <v-app-bar-title class="text-white mr-6">PAINEL ADMIN</v-app-bar-title>

        <div class="flex-1 d-flex justify-center">
          <v-btn-toggle v-model="aba" variant="outlined" density="comfortable" mandatory class="bg-transparent">
            <v-btn value="produtos" class="text-white">
              <v-icon class="mr-1">mdi-package-variant</v-icon>
              Produtos
            </v-btn>
            <v-btn value="usuarios" class="text-white">
              <v-icon class="mr-1">mdi-account-group</v-icon>
              Usuários
            </v-btn>
          </v-btn-toggle>
        </div>

        <div class="ml-auto d-flex align-center">
          <v-btn variant="outlined" class="mr-2 text-white" color="white"
            @click="router.push('/caracteristicas-produtos')">
            <v-icon class="mr-2 mt-1">mdi-cog-outline</v-icon>
            Características
          </v-btn>

          <v-btn variant="outlined" class="mr-2 text-white" color="white" @click="abrirAuditoria"
            :loading="carregandoAuditoria">
            <v-icon class="mr-2 mt-1">mdi-history</v-icon>
            Auditoria
          </v-btn>

          <v-btn @click="logout" class="white--text" color="error" variant="outlined">
            <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
            LOGOUT
          </v-btn>
        </div>
      </v-container>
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
                <v-img :src="p._imgError ? placeholderImg : principalImagem(p)" aspect-ratio="1" cover
                  @click="p.imagens?.length ? abrirPreview(p) : null" style="cursor: pointer"
                  @error="p._imgError = true">
                  <template #placeholder>
                    <div style="height:100%; display:flex; align-items:center; justify-content:center">
                      <span>Sem imagens</span>
                    </div>
                  </template>
                </v-img>

                <div v-if="p.imagens?.length > 1" class="d-flex gap-1 px-3 pt-2 pb-1">
                  <v-avatar v-for="img in p.imagens.slice(0, 4)" :key="img.id" size="40" rounded="lg" class="mr-1"
                    style="cursor:pointer" @click="abrirPreview(p, img)">
                    <v-img :src="resolverImagem(img.urlImagem)" cover />
                  </v-avatar>
                  <v-chip v-if="p.imagens.length > 4" size="x-small" variant="tonal">
                    +{{ p.imagens.length - 4 }}
                  </v-chip>
                </div>


                <v-card-item>
                  <div class="d-flex align-center justify-space-between">
                    <div class="text-subtitle-1 font-weight-bold">
                      {{ p.codigo || 'Sem código' }}
                    </div>
                    <div class="d-flex align-center gap-1">
                      <v-chip size="x-small" variant="tonal">{{ labelOf(bases, p.id_base) }}</v-chip>
                      <v-chip size="x-small" variant="tonal">{{ labelOf(tiposAcionamento, p.id_tipo_acionamento)
                      }}</v-chip>
                      <v-chip size="x-small" variant="tonal">{{ labelOf(tiposBucha, p.id_tipo_bucha) }}</v-chip>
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
              <v-select v-model="formCriarProduto.id_categoria" :items="categorias" item-title="nome" item-value="id"
                label="Categoria" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-tag-outline" />
              <v-text-field v-model="formCriarProduto.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="formCriarProduto.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="formCriarProduto.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="formCriarProduto.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-select v-model="formCriarProduto.id_tipo_acionamento" :items="tiposAcionamento" item-title="nome"
                item-value="id" label="Tipo de Acionamento" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="formCriarProduto.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="formCriarProduto.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-select v-model="formCriarProduto.id_tipo_bucha" :items="tiposBucha" item-title="nome" item-value="id"
                label="Tipo de Bucha" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="formCriarProduto.bucha_avulsa" label="Bucha Avulsa" prepend-inner-icon="mdi-shape"
                clearable />
              <v-select v-model="formCriarProduto.id_base" :items="bases" item-title="nome" item-value="id" label="Base"
                :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-archive" />
              <v-file-input v-model="arquivos" label="Imagens do produto" accept="image/*" multiple
                prepend-inner-icon="mdi-image" :rules="[rules.arquivosObrigatorios]" show-size />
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

              <v-select v-model="formProduto.id_categoria" :items="categorias" item-title="nome" item-value="id"
                label="Categoria" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-tag-outline" />
              <v-text-field v-model="formProduto.codigo" label="Código" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-barcode" />
              <v-text-field v-model="formProduto.capacidade_estatica" label="Capacidade Estática" type="number"
                prepend-inner-icon="mdi-weight-kilogram" />
              <v-text-field v-model="formProduto.capacidade_trabalho" label="Capacidade de Trabalho" type="number"
                prepend-inner-icon="mdi-dumbbell" />
              <v-text-field v-model="formProduto.reducao" label="Redução" prepend-inner-icon="mdi-cog" />
              <v-select v-model="formProduto.id_tipo_acionamento" :items="tiposAcionamento" item-title="nome"
                item-value="id" label="Tipo de Acionamento" :rules="[rules.obrigatorio]"
                prepend-inner-icon="mdi-engine" />
              <v-text-field v-model="formProduto.bucha_fixacao_altura" label="Bucha Fixação Altura"
                prepend-inner-icon="mdi-ruler" />
              <v-text-field v-model="formProduto.curso_mm" label="Curso (mm)" type="number"
                prepend-inner-icon="mdi-ruler-square" />
              <v-select v-model="formProduto.id_tipo_bucha" :items="tiposBucha" item-title="nome" item-value="id"
                label="Tipo de Bucha" :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-shape" />
              <v-text-field v-model="formProduto.bucha_avulsa" label="Bucha Avulsa"
                prepend-inner-icon="mdi-check-circle" />
              <v-select v-model="formProduto.id_base" :items="bases" item-title="nome" item-value="id" label="Base"
                :rules="[rules.obrigatorio]" prepend-inner-icon="mdi-archive" />
              <div style="grid-column: 1 / -1; border-top: 1px solid #eee; padding-top: 12px;">
                <div class="mb-2 font-weight-medium d-flex align-center">
                  <v-icon class="mr-2">mdi-image-multiple</v-icon>
                  Imagens do produto
                </div>


                <div v-if="produtoEditando?.imagens?.length" class="d-flex flex-wrap mb-3" style="gap: 8px;">
                  <div v-for="img in produtoEditando.imagens" :key="img.id" class="d-flex flex-column align-center"
                    style="width: 90px;">
                    <v-avatar size="64" rounded="lg" class="ml-1" style="cursor:pointer; position: relative;">
                      <v-img :src="resolverImagem(img.urlImagem)" cover />
                    </v-avatar>

                    <v-checkbox v-model="imagensRemovidasIds" :value="img.id" density="compact" hide-details
                      label="Excluir" class="mt-1" />
                  </div>
                </div>
                <v-alert v-else type="info" variant="tonal" text="Este produto ainda não possui imagens cadastradas."
                  class="mb-3" />


                <v-file-input v-model="arquivosEdicao" label="Novas imagens (opcional)" accept="image/*" multiple
                  prepend-inner-icon="mdi-image" show-size clearable />
              </div>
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

          <v-btn-toggle v-model="auditoriaTipo" mandatory density="comfortable" class="mr-2">
            <v-btn value="produtos">
              <v-icon class="mr-1">mdi-package-variant</v-icon> Produtos
            </v-btn>
            <v-btn value="logins">
              <v-icon class="mr-1">mdi-account-clock</v-icon> Logins
            </v-btn>
          </v-btn-toggle>

          <v-btn icon variant="text" @click="dialogAuditoria = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text>
          <template v-if="auditoriaTipo === 'produtos'">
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
                <tr v-for="h in auditoriaProdutos" :key="h.id">
                  <td>{{ h.id }}</td>
                  <td>{{ h.tipo }}</td>
                  <td>{{ h.descricao }}</td>
                  <td>#{{ h.id_produto ?? '—' }}</td>
                  <td>{{ h.nome_usuario ?? h.id_usuario ?? '—' }}</td>
                  <td>{{ formatarData(h.data) }}</td>
                </tr>
                <tr v-if="!auditoriaProdutos.length && !carregandoAuditoriaProdutos">
                  <td colspan="6">
                    <v-alert type="info" variant="tonal" title="Nada por aqui"
                      text="Sem registros de auditoria de produtos." />
                  </td>
                </tr>
              </tbody>
            </v-table>
          </template>

          <template v-else>
            <v-table density="comfortable">
              <thead>
                <tr>
                  <th style="width:80px;">ID</th>
                  <th style="width:200px;">Usuário</th>
                  <th style="width:220px;">Horário</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="l in auditoriaLogins" :key="l.id">
                  <td>{{ l.id }}</td>
                  <td>{{ l.nome_usuario || '—' }}</td>
                  <td>{{ formatarData(l.horario) }}</td>
                </tr>
                <tr v-if="!auditoriaLogins.length && !carregandoAuditoriaLogins">
                  <td colspan="3">
                    <v-alert type="info" variant="tonal" title="Nada por aqui" text="Sem registros de login." />
                  </td>
                </tr>
              </tbody>
            </v-table>
          </template>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text"
            @click="auditoriaTipo === 'produtos' ? listarAuditoriaProdutos() : listarAuditoriaLogins()"
            :loading="auditoriaTipo === 'produtos' ? carregandoAuditoriaProdutos : carregandoAuditoriaLogins">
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
    labelOf(bases.value, p.id_base).toLowerCase().includes(q) ||
    labelOf(tiposAcionamento.value, p.id_tipo_acionamento).toLowerCase().includes(q) ||
    labelOf(tiposBucha.value, p.id_tipo_bucha).toLowerCase().includes(q)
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
    const res = await axios.get(`${API}/produto`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = Array.isArray(res.data) ? res.data : (res.data?.content || [])

    const mapImagens = (p) => {
      const arr = p.imagensProduto || p.imagens || []
      if (Array.isArray(arr) && arr.length) return arr
      if (p.url_imagem) return [{ id: 0, urlImagem: p.url_imagem }]
      return []
    }

    produtos.value = data.map(p => ({
      ...p,
      imagens: mapImagens(p),
      id_categoria: p?.categoria?.id ?? p?.id_categoria ?? null,
      id_base: p?.base?.id ?? p?.id_base ?? null,
      id_tipo_acionamento: p?.tipoAcionamento?.id ?? p?.id_tipo_acionamento ?? null,
      id_tipo_bucha: p?.tipoBucha?.id ?? p?.id_tipo_bucha ?? null,
    }))
  } catch (err) {
    console.error('Erro ao listar produtos:', err)
    notify('Erro ao listar produtos', 'error')
  } finally {
    carregandoProdutos.value = false
  }
}


const principalImagem = (p) =>
  (p?.imagens?.length ? resolverImagem(p.imagens[0].urlImagem) : null) || '/no-image.png'

const dialogPreview = ref(false)
const previewLista = ref([])
const previewIndex = ref(0)

const abrirPreview = (p, startImg = null) => {
  previewLista.value = (p?.imagens || []).map(i => resolverImagem(i.urlImagem))
  const startUrl = startImg ? resolverImagem(startImg.urlImagem) : previewLista.value[0]
  previewIndex.value = Math.max(0, previewLista.value.indexOf(startUrl))
  dialogPreview.value = true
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
const criandoProduto = ref(false)
const formCriarProdutoRef = ref(null)
const formCriarProdutoValido = ref(false)
const produtoAtualId = ref(null)

const dialogEditarProduto = ref(false)
const salvandoProduto = ref(false)
const formEditarProdutoRef = ref(null)
const formEditarProdutoValido = ref(false)

const formCriarProduto = ref({
  codigo: '',
  capacidade_estatica: '',
  capacidade_trabalho: '',
  reducao: '',
  bucha_fixacao_altura: '',
  curso_mm: '',
  bucha_avulsa: '',
  base: '',
  arquivos: [],
  id_categoria: null,
  id_base: null,
  id_tipo_acionamento: null,
  id_tipo_bucha: null,
})

const formProduto = ref({ ...formCriarProduto.value })

const arquivos = ref([])
const produtoEditando = ref(null)
const arquivosEdicao = ref([])
const imagensRemovidasIds = ref([])

const abrirDialogCriarProduto = async () => {
  await listarCategorias()
  dialogCriarProduto.value = true
}

const fecharDialogCriarProduto = () => {
  dialogCriarProduto.value = false
  formCriarProduto.value = {
    codigo: '', capacidade_estatica: '', capacidade_trabalho: '', reducao: '',
    tipo_acionamento: '', bucha_fixacao_altura: '', curso_mm: '', tipo_bucha: '',
    bucha_avulsa: '', base: '', id_categoria: '', arquivos: []
  }
  formCriarProdutoRef.value?.resetValidation?.()
}



const categorias = ref([])
const bases = ref([])
const tiposAcionamento = ref([])
const tiposBucha = ref([])

const listarBases = async () => {
  const token = localStorage.getItem('token')
  const res = await axios.get(`${API}/base/listar`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  bases.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
}

const listarTiposAcionamento = async () => {
  const token = localStorage.getItem('token')
  const res = await axios.get(`${API}/tipoacionamento/listar`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  tiposAcionamento.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
}

const listarTiposBucha = async () => {
  const token = localStorage.getItem('token')
  const res = await axios.get(`${API}/tipobucha/listar`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  tiposBucha.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
}

const labelOf = (arr, id) => {
  if (id == null) return '—'
  const it = (arr || []).find(x => String(x.id) === String(id))
  return it?.nome ?? it?.descricao ?? it?.label ?? '—'
}

const listarCategorias = async () => {
  const token = localStorage.getItem('token')
  try {
    const res = await axios.get(`${API}/categoria/listar`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    categorias.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
  } catch (err) {
    console.error('Erro ao listar categorias:', err)
    notify('Erro ao listar categorias', 'error')
  }
}

const salvarCriacaoProduto = async () => {
  const token = localStorage.getItem('token')
  const ok = await formCriarProdutoRef.value?.validate()
  if (!ok || ok.valid === false) return

  const dados = formCriarProduto?.value ?? formCriarProduto
  const fd = new FormData()

  Object.entries(dados).forEach(([k, v]) => {
    if (k !== 'arquivos' && k !== 'arquivo' && k !== 'url_imagem') {
      fd.append(k, v == null ? '' : String(v))
    }
  })

  if (Array.isArray(arquivos.value)) {
    for (const f of arquivos.value) if (f) fd.append('files', f)
  } else if (arquivos.value) {
    fd.append('files', arquivos.value)
  }

  try {
    criandoProduto.value = true
    await axios.post(`${API}/produto/cadastro`, fd, {
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    })
    notify('Produto criado com sucesso ✅')
    await listarProdutos()
    fecharDialogCriarProduto()
    arquivos.value = []
  } catch (err) {
    console.error('Erro ao criar produto:', err)
    notify('Erro ao criar produto', 'error')
  } finally {
    criandoProduto.value = false
  }
}

const abrirDialogEditarProduto = async (p) => {
  await listarCategorias()

  produtoEditando.value = p

  produtoAtualId.value = p.id || p.codigo
  formProduto.value = {
    codigo: p.codigo ?? '',
    capacidade_estatica: p.capacidade_estatica ?? '',
    capacidade_trabalho: p.capacidade_trabalho ?? '',
    reducao: p.reducao ?? '',
    bucha_fixacao_altura: p.bucha_fixacao_altura ?? '',
    curso_mm: p.curso_mm ?? '',
    tipo_bucha: p.tipo_bucha ?? '',
    bucha_avulsa: p.bucha_avulsa ?? '',
    arquivo: null,
    id_categoria: p?.categoria?.id ?? p?.id_categoria ?? null,
    id_base: p?.base?.id ?? p?.id_base ?? null,
    id_tipo_acionamento: p?.tipoAcionamento?.id ?? p?.id_tipo_acionamento ?? null,
    id_tipo_bucha: p?.tipoBucha?.id ?? p?.id_tipo_bucha ?? null,
  }

  arquivosEdicao.value = []
  imagensRemovidasIds.value = []

  dialogEditarProduto.value = true
}

const fecharDialogEditarProduto = () => {
  dialogEditarProduto.value = false
  produtoAtualId.value = null
  produtoEditando.value = null
  formProduto.value = { ...formCriarProduto.value }
  arquivosEdicao.value = []
  imagensRemovidasIds.value = []
  formEditarProdutoRef.value?.resetValidation?.()
}

const salvarEdicaoProduto = async () => {
  const token = localStorage.getItem('token')
  const ok = await formEditarProdutoRef.value?.validate()
  if (!ok || ok.valid === false) return

  const dados = formProduto?.value ?? formProduto

  try {
    salvandoProduto.value = true

    const fd = new FormData()

    Object.entries(dados).forEach(([k, v]) => {
      if (k === 'arquivo' || k === 'arquivos' || k === 'url_imagem') return
      fd.append(k, v == null ? '' : String(v))
    })

    if (Array.isArray(imagensRemovidasIds.value)) {
      for (const id of imagensRemovidasIds.value) {
        fd.append('imagensRemovidas', id)
      }
    }

    if (Array.isArray(arquivosEdicao.value)) {
      for (const f of arquivosEdicao.value) {
        if (f) fd.append('files', f)
      }
    }

    await axios.put(`${API}/produto/${produtoAtualId.value}`, fd, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })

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

const auditoriaTipo = ref('produtos')
const dialogAuditoria = ref(false)
const auditoriaProdutos = ref([])
const carregandoAuditoriaProdutos = ref(false)

const auditoriaLogins = ref([])
const carregandoAuditoriaLogins = ref(false)

const formatarData = (iso) => {
  if (!iso) return '—'
  try { return new Date(iso).toLocaleString() } catch { return iso }
}

watch(auditoriaTipo, async (tipo) => {
  if (!dialogAuditoria.value) return
  if (tipo === 'produtos') await listarAuditoriaProdutos()
  else await listarAuditoriaLogins()
})

const listarAuditoriaProdutos = async () => {
  const token = localStorage.getItem('token')
  try {
    carregandoAuditoriaProdutos.value = true
    const res = await axios.get(`${API}/historico/listar`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    auditoriaProdutos.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
  } catch (e) {
    console.error('Erro ao listar auditoria de produtos:', e)
    notify('Erro ao listar auditoria de produtos', 'error')
  } finally {
    carregandoAuditoriaProdutos.value = false
  }
}

const listarAuditoriaLogins = async () => {
  const token = localStorage.getItem('token')
  try {
    carregandoAuditoriaLogins.value = true
    const res = await axios.get(`${API}/auditoria-usuario`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    auditoriaLogins.value = Array.isArray(res.data) ? res.data : (res.data?.content || [])
  } catch (e) {
    console.error('Erro ao listar auditoria de logins:', e)
    notify('Erro ao listar auditoria de logins', 'error')
  } finally {
    carregandoAuditoriaLogins.value = false
  }
}

const abrirAuditoria = async () => {
  dialogAuditoria.value = true
  if (auditoriaTipo.value === 'produtos') {
    await listarAuditoriaProdutos()
  } else {
    await listarAuditoriaLogins()
  }
}

onMounted(async () => {
  await Promise.all([listarCategorias(), listarBases(), listarTiposAcionamento(), listarTiposBucha()])
  if (aba.value === 'produtos') listarProdutos()
  else listarUsuarios()
})

watch(aba, (nova) => {
  if (nova === 'produtos') listarProdutos()
  else listarUsuarios()
})
</script>

<style scoped>
.d-flex {
  display: flex;
}

.align-center {
  align-items: center;
}

.justify-center {
  justify-content: center;
}

.flex-1 {
  flex: 1 1 auto;
}

.mr-6 {
  margin-right: 24px;
}

.ml-auto {
  margin-left: auto;
}

.py-0 {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}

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

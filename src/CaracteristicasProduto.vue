<template>
    <v-main>
        <v-app-bar>
            <v-app-bar-title>Características de Produto</v-app-bar-title>
            <v-spacer />
            <v-btn @click="voltar" class="ml-auto white--text" color="error" variant="outlined">
                <v-icon class="mr-2 mt-1">mdi-logout</v-icon>
                VOLTAR
            </v-btn>
            <v-btn variant="outlined" color="primary" @click="refetch()" :loading="loading.list">
                <v-icon class="mr-2 mt-1">mdi-cached</v-icon> Atualizar
            </v-btn>
        </v-app-bar>

        <v-container class="py-6">
            <v-tabs v-model="tab" bg-color="primary" slider-color="white" class="rounded-xl">
                <v-tab value="base" selected-class="is-active">Bases</v-tab>
                <v-tab value="tipoacionamento" selected-class="is-active">Tipos de Acionamento</v-tab>
                <v-tab value="tipobucha" selected-class="is-active">Tipos de Bucha</v-tab>
            </v-tabs>

            <v-window v-model="tab" class="mt-4">
                <v-window-item :value="tab">
                    <div class="flex items-center gap-3 mb-3">
                        <v-text-field v-model="search" density="comfortable" label="Buscar por nome"
                            prepend-inner-icon="mdi-magnify" hide-details clearable class="max-w-[420px]" />
                        <v-spacer />
                        <v-btn color="primary" @click="openCreate()">
                            <v-icon class="mr-2 mt-1">mdi-plus</v-icon>
                            Novo {{ current.label }}
                        </v-btn>
                    </div>

                    <v-table density="comfortable" class="rounded-2xl elevation-1">
                        <thead>
                            <tr>
                                <th style="width:120px;">ID</th>
                                <th>Nome</th>
                                <th style="width:120px; text-align:center;">Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-if="loading.list">
                                <td colspan="3">
                                    <v-skeleton-loader type="table-row@4" />
                                </td>
                            </tr>
                            <tr v-for="it in filteredItems" :key="it.id">
                                <td>{{ it.id }}</td>
                                <td>{{ it.nome }}</td>
                                <td class="text-center">
                                    <v-btn icon variant="text" @click="openEdit(it)">
                                        <v-icon>mdi-pencil</v-icon>
                                    </v-btn>
                                    <v-btn icon variant="text" :loading="loading.deleteId === it.id"
                                        @click="confirmDelete(it)">
                                        <v-icon color="red">mdi-delete</v-icon>
                                    </v-btn>
                                </td>
                            </tr>
                            <tr v-if="!loading.list && !filteredItems.length">
                                <td colspan="3">
                                    <v-alert variant="tonal" type="info" text="Sem dados para exibir." />
                                </td>
                            </tr>
                        </tbody>
                    </v-table>
                </v-window-item>
            </v-window>
        </v-container>

        <v-dialog v-model="dialog.open" max-width="520" persistent>
            <v-card>
                <v-card-title class="d-flex align-center">
                    <v-icon class="mr-2">{{ dialog.mode === 'create' ? 'mdi-plus-box' : 'mdi-pencil-box' }}</v-icon>
                    {{ dialog.mode === 'create' ? `Novo ${current.label}` : `Editar ${current.label}` }}
                    <v-spacer />
                    <v-btn icon variant="text" :disabled="loading.save" @click="closeDialog()">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <v-card-text>
                    <v-form ref="formRef" v-model="formValid">
                        <v-text-field v-model="form.nome" label="Nome" :rules="[rules.required, rules.min2]"
                            prepend-inner-icon="mdi-tag-text" clearable />
                    </v-form>
                </v-card-text>

                <v-card-actions class="px-4 pb-4">
                    <v-spacer />
                    <v-btn variant="text" :disabled="loading.save" @click="closeDialog()">Cancelar</v-btn>
                    <v-btn color="primary" :loading="loading.save" :disabled="!formValid" @click="saveDialog()">
                        <v-icon class="mr-2">mdi-content-save</v-icon>
                        Salvar
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <v-snackbar v-model="snack.show" :color="snack.color" timeout="2400">
            {{ snack.msg }}
        </v-snackbar>
    </v-main>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import router from './router'

const API = 'http://localhost:8080'
const tokenHeader = () => {
    const t = localStorage.getItem('token')
    return t ? { Authorization: `Bearer ${t}` } : {}
}

const RESOURCES = {
    base: {
        label: 'Base',
        routes: {
            list: () => '/base/listar',
            getOne: (id) => `/base/listar/${id}`,
            create: () => '/base/cadastro',
            update: (id) => `/base/editar/${id}`,
            delete: (id) => `/base/deletar/${id}`,
        },
    },
    tipoacionamento: {
        label: 'Tipo de Acionamento',
        routes: {
            list: () => '/tipoacionamento/listar',
            getOne: (id) => `/tipoacionamento/listar/${id}`,
            create: () => '/tipoacionamento/cadastro',
            update: (id) => `/tipoacionamento/editar/${id}`,
            delete: (id) => `/tipoacionamento/delete/${id}`,
        },
    },
    tipobucha: {
        label: 'Tipo de Bucha',
        routes: {
            list: () => '/tipobucha/listar',
            getOne: (id) => `/tipobucha/listar/${id}`,
            create: () => '/tipobucha/cadastro',
            update: (id) => `/tipobucha/editar/${id}`,
            delete: (id) => `/tipobucha/deletar/${id}`,
        },
    },
}

const tab = ref('base')
const items = ref([])
const search = ref('')

const loading = ref({ list: false, save: false, deleteId: null })
const snack = ref({ show: false, msg: '', color: 'success' })

const dialog = ref({ open: false, mode: 'create', editId: null })
const formRef = ref(null)
const formValid = ref(false)
const form = ref({ nome: '' })

const current = computed(() => RESOURCES[tab.value])

const filteredItems = computed(() => {
    if (!search.value?.trim()) return items.value
    const q = search.value.toLowerCase()
    return items.value.filter(it => String(it.nome || '').toLowerCase().includes(q))
})

const notify = (msg, color = 'success') => {
    snack.value = { show: true, msg, color }
}

const refetch = async () => {
    try {
        loading.value.list = true
        const res = await axios.get(API + current.value.routes.list(), { headers: tokenHeader() })
        const data = Array.isArray(res.data) ? res.data : (res.data?.content || [])
        items.value = data.map((it) => ({
            id: it.id ?? it.ID ?? it.codigo ?? null,
            nome: it.nome ?? it.descricao ?? it.label ?? String(it.id ?? ''),
            raw: it,
        }))
    } catch (e) {
        console.error(e)
        notify(`Erro ao listar ${current.value.label.toLowerCase()}s`, 'error')
    } finally {
        loading.value.list = false
    }
}

const openCreate = () => {
    dialog.value = { open: true, mode: 'create', editId: null }
    form.value = { nome: '' }
    formValid.value = false
}

const openEdit = (row) => {
    dialog.value = { open: true, mode: 'edit', editId: row.id }
    form.value = { nome: row.nome ?? '' }
    formValid.value = true
}

const closeDialog = () => {
    dialog.value.open = false
}

const salvarBase = async () => {
}

const saveDialog = async () => {
    const ok = await formRef.value?.validate()
    if (!ok || ok.valid === false) return

    const payload = { nome: form.value.nome?.trim() ?? '' }
    loading.value.save = true
    try {
        if (dialog.value.mode === 'create') {
            await axios.post(API + current.value.routes.create(), payload, { headers: tokenHeader() })
            notify(`${current.value.label} criado(a) com sucesso ✅`)
        } else {
            await axios.put(API + current.value.routes.update(dialog.value.editId), payload, { headers: tokenHeader() })
            notify(`${current.value.label} atualizado(a) com sucesso ✅`)
        }
        await refetch()
        closeDialog()
    } catch (e) {
        console.error(e)
        notify('Erro ao salvar', 'error')
    } finally {
        loading.value.save = false
    }
}

const confirmDelete = async (row) => {
    if (!window.confirm(`Excluir ${current.value.label} "${row.nome}"?`)) return
    loading.value.deleteId = row.id
    try {
        await axios.delete(API + current.value.routes.delete(row.id), { headers: tokenHeader() })
        notify(`${current.value.label} excluído(a) com sucesso 🎯`)
        await refetch()
    } catch (e) {
        console.error(e)
        notify('Erro ao excluir', 'error')
    } finally {
        loading.value.deleteId = null
    }
}

const rules = {
    required: (v) => (v != null && String(v).trim() !== '') || 'Campo obrigatório',
    min2: (v) => (String(v || '').trim().length >= 2) || 'Mínimo de 2 caracteres',
}

const voltar = () => {
    const role = localStorage.getItem('role') || ''
    if (role === 'ADMIN') router.push('/admin')
    else if (role === 'ENGENHARIA') router.push('/engenharia')
    else router.push('/')
}

onMounted(refetch)
watch(tab, () => { search.value = ''; refetch() })
</script>

<style scoped>
:deep(.v-tab) {
    color: rgba(255, 255, 255, 0.85);
    font-weight: 500;
}

:deep(.v-tab.is-active) {
    color: #fff !important;
    font-weight: 700;
    text-shadow: 0 0 1px rgba(0, 0, 0, .15);
}

:deep(.v-tab.is-active .v-tab__slider) {
    background-color: #fff !important;
}

.flex {
    display: flex;
}

.items-center {
    align-items: center;
}

.gap-3 {
    gap: 12px;
}

.max-w-\[420px\] {
    max-width: 420px;
}

.rounded-xl {
    border-radius: 16px;
}

.rounded-2xl {
    border-radius: 20px;
}
</style>

<script setup lang="ts">
// Référence de l'API v2, construite à partir de public/openapi-v2.json (aucune dépendance).
import { withBase, useData } from 'vitepress';
import spec from '../../../public/openapi-v2.json';

const { lang } = useData();
const fr = () => lang.value.startsWith('fr');
const doc = spec as any;
const groups: Record<string, { method: string; path: string; op: any }[]> = {};
for (const [path, ops] of Object.entries<any>(doc.paths)) {
  for (const [method, op] of Object.entries<any>(ops)) (groups[op.tags?.[0] ?? 'v2'] ??= []).push({ method, path, op });
}
const schemaOf = (op: any) => {
  const ref = op.requestBody?.content?.['application/json']?.schema?.$ref;
  return ref ? doc.components.schemas[ref.split('/').pop()] : null;
};
const typeOf = (p: any) => (p.enum ? p.enum.join(' | ') : p.type === 'array' ? `${p.items?.type ?? 'object'}[]` : (p.type ?? 'object'));
</script>

<template>
  <p><a :href="withBase('/openapi-v2.json')" download>openapi-v2.json</a></p>
  <template v-for="(routes, tag) in groups" :key="tag">
    <h2 :id="tag">{{ tag }}</h2>
    <details v-for="r in routes" :key="r.method + r.path" class="custom-block details">
      <summary><code>{{ r.method.toUpperCase() }} {{ r.path }}</code> {{ r.op.summary }}</summary>
      <template v-if="r.op.parameters?.length">
        <p><strong>{{ fr() ? 'Paramètres' : 'Parameters' }}</strong></p>
        <ul>
          <li v-for="p in r.op.parameters" :key="p.name">
            <code>{{ p.name }}</code> ({{ p.in }}<template v-if="p.required">, {{ fr() ? 'obligatoire' : 'required' }}</template>) {{ p.description }}
          </li>
        </ul>
      </template>
      <template v-if="schemaOf(r.op)">
        <p><strong>{{ fr() ? 'Corps JSON' : 'JSON body' }}</strong></p>
        <ul>
          <li v-for="(p, name) in schemaOf(r.op).properties" :key="name">
            <code>{{ name }}</code> : {{ typeOf(p) }}<template v-if="schemaOf(r.op).required?.includes(name)"> ({{ fr() ? 'obligatoire' : 'required' }})</template> {{ p.description }}
          </li>
        </ul>
      </template>
    </details>
  </template>
</template>

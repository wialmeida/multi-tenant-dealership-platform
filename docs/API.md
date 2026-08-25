# API pública do WAP Motors (v1)

Toda loja (tenant) da plataforma tem uma chave de API própria, visível e regenerável em
`/superadmin` → coluna "Chave de API". Um site construído sob medida para essa loja usa essa
chave para ler o estoque e enviar leads de volta pro CRM.

## Autenticação

Toda requisição precisa do cabeçalho:

```
Authorization: Bearer <api_key>
```

Sem esse cabeçalho, ou com uma chave inválida/revogada, toda rota responde `401`:

```json
{ "error": "Chave de API inválida ou ausente." }
```

## `GET /api/v1/vehicles`

Lista o estoque disponível da loja (nunca inclui custo, margem ou preço de venda — só os campos
que já aparecem no site público hoje).

```bash
curl -H "Authorization: Bearer wap_live_..." https://<seu-dominio>/api/v1/vehicles
```

```json
{
  "vehicles": [
    {
      "id": "uuid",
      "tenant_id": "uuid",
      "title": "Honda Civic Touring 2022",
      "brand": "Honda",
      "category": "Sedan",
      "year": 2022,
      "km": 32000,
      "doors": 4,
      "color": "Prata",
      "gear": "Automático",
      "fuel": "Flex",
      "table_price": 145000,
      "options": ["Ar condicionado", "Câmera de ré"],
      "premium": false,
      "photo_urls": ["https://.../foto1.jpg"],
      "created_at": "2026-01-10T12:00:00.000Z"
    }
  ]
}
```

## `GET /api/v1/vehicles/:id`

Detalhe de um veículo específico. `404` se o id não existir (ou não pertencer à loja da chave
usada).

```bash
curl -H "Authorization: Bearer wap_live_..." https://<seu-dominio>/api/v1/vehicles/<id>
```

```json
{ "vehicle": { "id": "uuid", "title": "Honda Civic Touring 2022", "...": "..." } }
```

## `POST /api/v1/leads`

Envia um lead capturado no site direto pro funil de Clientes da loja (entra na etapa "Lead
novo"). Só `name` é obrigatório.

```bash
curl -X POST https://<seu-dominio>/api/v1/leads \
  -H "Authorization: Bearer wap_live_..." \
  -H "Content-Type: application/json" \
  -d '{"name":"Maria Silva","phone":"51999990000","vehicle_id":"uuid-do-carro-opcional","note":"Quero saber sobre financiamento"}'
```

Resposta `201`:

```json
{ "id": "uuid-do-lead-criado" }
```

Erros: `400` se `name` estiver ausente/vazio ou o corpo não for JSON válido; `401` se a chave for
inválida.

## CORS

Todas as rotas respondem com `Access-Control-Allow-Origin: *` — podem ser chamadas direto do
navegador em qualquer domínio, sem proxy. A chave de API é o único controle de acesso.

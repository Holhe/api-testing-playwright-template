import { StatusCodes } from 'http-status-codes'
import { APIRequestContext, expect, test } from '@playwright/test'
import { AccountDTO } from '../../dto/AccountDTO'
import { DepositDTO } from '../../dto/DepositDTO'
import { TransferDTO } from '../../dto/TransferDTO'

const baseUrl = 'https://shop.tl-academy.ee'
const authHeader = {
  'X-API-KEY': 'my-api-key',
}

// interface CreatedAccountResp {
//   id: number,
//   owner: string,
//   currency: string,
//   balance: number,
//   createdAt: string
// }ßß

type CreatedAccountResp = {
  id: number
  owner: string
  currency: string
  balance: number
  createdAt: string
}

type CreatedAccountErrorResp = {
  error: string
}

test.describe('/api/accounts critical path', () => {
  test('TL-11-1 POST /api/accounts with valid data without currency', async ({ request }) => {
    const account = new AccountDTO('Test Owner')
    const response = await request.post(baseUrl + '/api/accounts', {
      headers: authHeader,
      data: account,
    })
    const respBody: CreatedAccountResp = await response.json()
    console.log(respBody)
    expect(response.status()).not.toBe(StatusCodes.FORBIDDEN)
    expect(response.status()).toBe(StatusCodes.CREATED)
    expect(respBody.owner).toBe(account.owner)
  })

  const currencies = ['USD', 'EUR', 'GBP']

  test(`TL-11-3 POST /api/accounts with valid data and all supported currencies: ${currencies}`, async ({
    request,
  }) => {
    for (const currency of currencies) {
      const account = new AccountDTO('Test Owner', currency)
      const response = await request.post(baseUrl + '/api/accounts', {
        headers: authHeader,
        data: account,
      })
      const respBody: CreatedAccountResp = await response.json()
      console.log(respBody)
      expect.soft(response.status(), `Tested ${currency} currency`).not.toBe(StatusCodes.FORBIDDEN)
      expect.soft(response.status(), `Tested ${currency} currency`).toBe(StatusCodes.CREATED)
      expect.soft(respBody.owner, `Tested ${currency} currency`).toBe(account.owner)
      expect.soft(respBody.currency, `Tested ${currency} currency`).toBe(account.currency)
    }
  })
})

test.describe('/api/accounts negative tests', () => {
  test('TL-11-2 POST /api/accounts with invalid data', async ({ request }) => {
    const account = new AccountDTO('Test Owner', 'PLN')
    const response = await request.post(baseUrl + '/api/accounts', {
      headers: authHeader,
      data: account,
    })

    const respBody: CreatedAccountErrorResp = await response.json()
    console.log(respBody)
    expect.soft(response.status()).not.toBe(StatusCodes.FORBIDDEN)
    expect.soft(response.status()).toBe(StatusCodes.BAD_REQUEST)
    expect.soft(respBody.error).not.toBeUndefined()
    expect.soft(respBody.error.length).toBeGreaterThan(0)
  })
})

async function createAccount(request: APIRequestContext, currency?: string): Promise<number> {
  const account = new AccountDTO('Test Owner', currency)
  const response = await request.post(baseUrl + '/api/accounts', {
    headers: authHeader,
    data: account,
  })
  const respBody: CreatedAccountResp = await response.json()
  return respBody.id
}

async function depositToAccount(
  request: APIRequestContext,
  accountId: number,
  amount: number,
): Promise<void> {
  await request.post(baseUrl + `/api/accounts/${accountId}/deposit`, {
    headers: authHeader,
    data: new DepositDTO(amount),
  })
}

test.describe('POST /api/accounts', () => {
  test('TL-11-4 POST /api/accounts without owner', async ({ request }) => {
    const account = new AccountDTO('', 'EUR')
    const response = await request.post(baseUrl + '/api/accounts', {
      headers: authHeader,
      data: account,
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })

  test('TL-11-5 POST /api/accounts without X-API-KEY', async ({ request }) => {
    const account = new AccountDTO('Test Owner')
    const response = await request.post(baseUrl + '/api/accounts', {
      data: account,
    })
    expect(response.status()).toBe(StatusCodes.UNAUTHORIZED)
  })
})

test.describe('GET /api/accounts', () => {
  test('TL-11-6 GET /api/accounts with valid X-API-KEY', async ({ request }) => {
    const response = await request.get(baseUrl + '/api/accounts', {
      headers: authHeader,
    })
    expect(response.status()).toBe(StatusCodes.OK)
  })

  test('TL-11-7 GET /api/accounts without X-API-KEY', async ({ request }) => {
    const response = await request.get(baseUrl + '/api/accounts')
    expect(response.status()).toBe(StatusCodes.UNAUTHORIZED)
  })

  test('TL-11-8 GET /api/accounts with invalid X-API-KEY', async ({ request }) => {
    const response = await request.get(baseUrl + '/api/accounts', {
      headers: { 'X-API-KEY': 'invalid-key' },
    })
    expect(response.status()).toBe(StatusCodes.UNAUTHORIZED)
  })
})

test.describe('GET /api/accounts/{id}', () => {
  test('TL-11-9 GET /api/accounts/{id} with existing id', async ({ request }) => {
    const accountId = await createAccount(request)
    const response = await request.get(baseUrl + `/api/accounts/${accountId}`, {
      headers: authHeader,
    })
    expect(response.status()).toBe(StatusCodes.OK)
  })

  test('TL-11-10 GET /api/accounts/{id} with not existing id', async ({ request }) => {
    const response = await request.get(baseUrl + '/api/accounts/999999', {
      headers: authHeader,
    })
    expect(response.status()).toBe(StatusCodes.NOT_FOUND)
  })

  test('TL-11-11 GET /api/accounts/{id} with id as string', async ({ request }) => {
    const response = await request.get(baseUrl + '/api/accounts/abc', {
      headers: authHeader,
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })

  test('TL-11-12 GET /api/accounts/{id} with zero id', async ({ request }) => {
    const response = await request.get(baseUrl + '/api/accounts/0', {
      headers: authHeader,
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })

  test('TL-11-13 GET /api/accounts/{id} without X-API-KEY', async ({ request }) => {
    const accountId = await createAccount(request)
    const response = await request.get(baseUrl + `/api/accounts/${accountId}`)
    expect(response.status()).toBe(StatusCodes.UNAUTHORIZED)
  })
})

test.describe('POST /api/accounts/{id}/deposit', () => {
  test('TL-11-14 POST deposit with valid amount', async ({ request }) => {
    const accountId = await createAccount(request)
    const response = await request.post(baseUrl + `/api/accounts/${accountId}/deposit`, {
      headers: authHeader,
      data: new DepositDTO(25.5),
    })
    expect(response.status()).toBe(StatusCodes.OK)
  })

  test('TL-11-15 POST deposit with zero amount', async ({ request }) => {
    const accountId = await createAccount(request)
    const response = await request.post(baseUrl + `/api/accounts/${accountId}/deposit`, {
      headers: authHeader,
      data: new DepositDTO(0),
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })

  test('TL-11-16 POST deposit with amount as string', async ({ request }) => {
    const accountId = await createAccount(request)
    const response = await request.post(baseUrl + `/api/accounts/${accountId}/deposit`, {
      headers: authHeader,
      data: new DepositDTO('10'),
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })

  test('TL-11-17 POST deposit with more than 2 decimal places', async ({ request }) => {
    const accountId = await createAccount(request)
    const response = await request.post(baseUrl + `/api/accounts/${accountId}/deposit`, {
      headers: authHeader,
      data: new DepositDTO(1.234),
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })

  test('TL-11-18 POST deposit to not existing account', async ({ request }) => {
    const response = await request.post(baseUrl + '/api/accounts/999999/deposit', {
      headers: authHeader,
      data: new DepositDTO(10),
    })
    expect(response.status()).toBe(StatusCodes.NOT_FOUND)
  })
})

test.describe('POST /api/accounts/{id}/transfer', () => {
  test('TL-11-19 POST transfer with valid data', async ({ request }) => {
    const fromId = await createAccount(request, 'EUR')
    const toId = await createAccount(request, 'EUR')
    await depositToAccount(request, fromId, 100)

    const response = await request.post(baseUrl + `/api/accounts/${fromId}/transfer`, {
      headers: authHeader,
      data: new TransferDTO(toId, 30),
    })
    expect(response.status()).toBe(StatusCodes.OK)
  })

  test('TL-11-20 POST transfer with insufficient funds', async ({ request }) => {
    const fromId = await createAccount(request, 'EUR')
    const toId = await createAccount(request, 'EUR')

    const response = await request.post(baseUrl + `/api/accounts/${fromId}/transfer`, {
      headers: authHeader,
      data: new TransferDTO(toId, 50),
    })
    expect(response.status()).toBe(StatusCodes.CONFLICT)
  })

  test('TL-11-21 POST transfer to not existing account', async ({ request }) => {
    const fromId = await createAccount(request, 'EUR')
    await depositToAccount(request, fromId, 100)

    const response = await request.post(baseUrl + `/api/accounts/${fromId}/transfer`, {
      headers: authHeader,
      data: new TransferDTO(999999, 10),
    })
    expect(response.status()).toBe(StatusCodes.NOT_FOUND)
  })

  // known bug: API returns 200 instead of 400
  test.fail('TL-11-22 POST transfer to the same account', async ({ request }) => {
    const fromId = await createAccount(request, 'EUR')
    await depositToAccount(request, fromId, 100)

    const response = await request.post(baseUrl + `/api/accounts/${fromId}/transfer`, {
      headers: authHeader,
      data: new TransferDTO(fromId, 10),
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })

  // known bug: API returns 200 instead of 400
  test.fail('TL-11-23 POST transfer between different currencies', async ({ request }) => {
    const fromId = await createAccount(request, 'EUR')
    const toId = await createAccount(request, 'USD')
    await depositToAccount(request, fromId, 100)

    const response = await request.post(baseUrl + `/api/accounts/${fromId}/transfer`, {
      headers: authHeader,
      data: new TransferDTO(toId, 10),
    })
    expect(response.status()).toBe(StatusCodes.BAD_REQUEST)
  })
})

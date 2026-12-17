import { StatusCodes } from 'http-status-codes'
import { expect, test } from '@playwright/test'

test.describe('GET /product/{id}', () => {
  test('get product with correct id should receive code 200', async ({ request }) => {
    // Build and send a GET request to the server
    const response = await request.get('https://shop.tl-academy.ee/api/products/1')

    // parse raw response body to json
    const responseBody = await response.json()
    const statusCode = response.status()
    // Log the response status, body and headers
    console.log('response body:', responseBody)
    // Check if the response status is 200
    expect(statusCode).toBe(StatusCodes.OK)
  })

  test('get product with correct id should receive code 404', async ({ request }) => {
    const allProductResponse = await request.get('https://shop.tl-academy.ee/api/products')
    const allProductBody = await allProductResponse.json()
    const lastProductId: number = allProductBody.length

    const oneProductResponse = await request.get(
      'https://shop.tl-academy.ee/api/products/' + lastProductId + 1,
    ) // + 1 req
    const oneProductBody = await oneProductResponse.json()
    const oneProductStatusCode = oneProductResponse.status()

    console.log('response body:', oneProductBody)
    expect(oneProductStatusCode).toBe(StatusCodes.NOT_FOUND)
  })

  test('get product with incorrect id should receive code 400', async ({ request }) => {
    // Build and send a GET request to the server
    const response = await request.get('https://shop.tl-academy.ee/api/products/q1231wefqwef1232')

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('get product with negative id should receive code 400', async ({ request }) => {
    const response = await request.get('https://shop.tl-academy.ee/api/products/-1')

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('get product with incorrect id with number first should receive code 400', async ({
    request,
  }) => {
    const response = await request.get('https://shop.tl-academy.ee/api/products/1fewfwefwef')

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('get product with zero id should receive code 400', async ({ request }) => {
    const response = await request.get('https://shop.tl-academy.ee/api/products/0')

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })
})

test('post product with correct data should receive code 201', async ({ request }) => {
  // prepare request body
  const requestBody = {
    name: 'Orange',
    category: 'Fruit',
    price: 2.39,
    quantity: 10,
  }
  // Send a POST request to the server
  const response = await request.post('https://shop.tl-academy.ee/api/products', {
    data: requestBody,
  })
  // parse raw response body to json
  const responseBody = await response.json()
  const statusCode = response.status()

  // Log the response status and body
  console.log('response status:', statusCode)
  console.log('response body:', responseBody)

  expect(statusCode).toBe(StatusCodes.CREATED)
  // check that body.name is string type
  expect(typeof responseBody.name).toBe('string')
  // check that body.price is number type
  expect(typeof responseBody.price).toBe('number')
})

test.describe('POST /products negative', () => {
  test('post product without name should receive code 400', async ({ request }) => {
    const requestBody = {
      category: 'Fruit',
      price: 2.39,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with empty name should receive code 400', async ({ request }) => {
    const requestBody = {
      name: '',
      category: 'Fruit',
      price: 2.39,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with name longer than 100 characters should receive code 400', async ({
    request,
  }) => {
    const requestBody = {
      name: 'a'.repeat(101),
      category: 'Fruit',
      price: 2.39,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product without category should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      price: 2.39,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with empty category should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: '',
      price: 2.39,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with category longer than 50 characters should receive code 400', async ({
    request,
  }) => {
    const requestBody = {
      name: 'Orange',
      category: 'a'.repeat(51),
      price: 2.39,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product without price should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: 'Fruit',
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with price as string should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: 'Fruit',
      price: '2.39',
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with negative quantity should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: 'Fruit',
      price: 2.39,
      quantity: -1,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with fractional quantity should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: 'Fruit',
      price: 2.39,
      quantity: 1.5,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with available as string should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: 'Fruit',
      price: 2.39,
      quantity: 10,
      available: 'yes',
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  test('post product with body that is not JSON should receive code 400', async ({ request }) => {
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      headers: { 'Content-Type': 'application/json' },
      data: 'not json',
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  // known bug: API returns 201 instead of 400
  test.fail('post product with zero price should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: 'Fruit',
      price: 0,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  // known bug: API returns 201 instead of 400
  test.fail('post product with negative price should receive code 400', async ({ request }) => {
    const requestBody = {
      name: 'Orange',
      category: 'Fruit',
      price: -1,
      quantity: 10,
    }
    const response = await request.post('https://shop.tl-academy.ee/api/products', {
      data: requestBody,
    })

    const responseBody = await response.json()
    const statusCode = response.status()

    console.log('response body:', responseBody)
    expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  // known bug: API returns 201 instead of 400
  test.fail(
    'post product with zero quantity and available true should receive code 400',
    async ({ request }) => {
      const requestBody = {
        name: 'Orange',
        category: 'Fruit',
        price: 2.39,
        quantity: 0,
        available: true,
      }
      const response = await request.post('https://shop.tl-academy.ee/api/products', {
        data: requestBody,
      })

      const responseBody = await response.json()
      const statusCode = response.status()

      console.log('response body:', responseBody)
      expect(statusCode).toBe(StatusCodes.BAD_REQUEST)
    },
  )
})

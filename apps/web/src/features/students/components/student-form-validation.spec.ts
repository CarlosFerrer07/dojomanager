import { describe, expect, it } from 'vitest'
import { changedFields, studentFormResolver } from './student-form-validation'

const contact = { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' }
const resolverOptions = { fields: {}, shouldUseNativeValidation: false }

describe('Create student form', () => {
  it('returns normalized contact details', async () => {
    const resolve = studentFormResolver()

    const result = await resolve({ ...contact, firstName: ' Ada ' }, undefined, resolverOptions)

    expect(result).toEqual({ values: contact, errors: {} })
  })

  it.each([
    ['firstName', '   '],
    ['lastName', ''],
    ['email', 'invalid-email'],
  ] as const)('reports an invalid %s next to its field', async (field, value) => {
    const resolve = studentFormResolver()

    const result = await resolve({ ...contact, [field]: value }, undefined, resolverOptions)

    expect(result.values).toEqual({})
    expect(result.errors).toEqual({ [field]: expect.objectContaining({ message: expect.any(String) }) })
  })
})

describe('Edit student form', () => {
  it('produces a normalized patch with only changed fields', async () => {
    const resolve = studentFormResolver(contact)

    const result = await resolve(
      { ...contact, firstName: ' Ada ', email: ' new@example.com ' },
      undefined,
      resolverOptions,
    )

    expect(result.errors).toEqual({})
    if (typeof result.values.email !== 'string' || typeof result.values.firstName !== 'string' || typeof result.values.lastName !== 'string') throw new Error('Expected validated contact details')
    expect(changedFields({ firstName: result.values.firstName, lastName: result.values.lastName, email: result.values.email }, contact)).toEqual({ email: 'new@example.com' })
  })

  it.each(['Ada', ' Ada '])('produces an empty patch for the equivalent first name %j', async (firstName) => {
    const resolve = studentFormResolver(contact)

    const result = await resolve({ ...contact, firstName }, undefined, resolverOptions)

    expect(result.errors).toEqual({})
    if (typeof result.values.email !== 'string' || typeof result.values.firstName !== 'string' || typeof result.values.lastName !== 'string') throw new Error('Expected validated contact details')
    expect(changedFields({ firstName: result.values.firstName, lastName: result.values.lastName, email: result.values.email }, contact)).toEqual({})
  })

  it('reports an invalid changed field and accepts unchanged legacy fields', async () => {
    const initialValues = { ...contact, email: 'legacy-address' }
    const resolve = studentFormResolver(initialValues)

    const result = await resolve({ ...initialValues, lastName: '' }, undefined, resolverOptions)

    expect(result.values).toEqual({})
    expect(result.errors).toEqual({ lastName: expect.objectContaining({ message: expect.any(String) }) })
  })
})

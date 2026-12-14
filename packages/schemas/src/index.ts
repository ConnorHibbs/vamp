import { Type, type Static } from 'typebox';

export const CounterPayloadSchema = Type.Object({
  value: Type.Integer({ minimum: 0 }),
});

export const CounterResponseSchema = Type.Object({
  value: Type.Integer({ minimum: 0 }),
});

export type CounterPayload = Static<typeof CounterPayloadSchema>;
export type CounterResponse = Static<typeof CounterResponseSchema>;
// Script of the event simulator: which node acts, which wire the event travels and what the log says.
export type Source = 'schedule' | 'http';
export type StepKey =
  | 'emit' | 'queue' | 'request' | 'invoke' | 'fail' | 'back' | 'retry' | 'store' | 'notify' | 'done' | 'ok' | 'error';

export interface Step {
  key: StepKey;
  node: string;
  /** Index in `wires` / `wiresTall`; both lists share the same order. */
  wire?: number;
  /** The event travels from the end of the wire to its start. */
  reverse?: boolean;
  bad?: boolean;
}

const fanOut: Step[] = [
  { key: 'store', node: 'DynamoDB', wire: 3 },
  { key: 'notify', node: 'SNS', wire: 4 },
];

export function planFlow(source: Source, fail: boolean): Step[] {
  if (source === 'http') {
    const start: Step[] = [
      { key: 'request', node: 'API Gateway' },
      { key: 'invoke', node: 'Lambda', wire: 2 },
    ];
    // A synchronous call has no queue behind it: the caller gets the error and decides.
    if (fail) return [...start, { key: 'fail', node: 'Lambda', bad: true }, { key: 'error', node: 'API Gateway', wire: 2, reverse: true, bad: true }];
    return [...start, ...fanOut, { key: 'ok', node: 'API Gateway', wire: 2, reverse: true }];
  }
  const start: Step[] = [
    { key: 'emit', node: 'EventBridge' },
    { key: 'queue', node: 'SQS', wire: 0 },
    { key: 'invoke', node: 'Lambda', wire: 1 },
  ];
  // The message was never deleted, so the queue delivers it again.
  const retry: Step[] = fail
    ? [
        { key: 'fail', node: 'Lambda', bad: true },
        { key: 'back', node: 'SQS', wire: 1, reverse: true, bad: true },
        { key: 'retry', node: 'Lambda', wire: 1 },
      ]
    : [];
  return [...start, ...retry, ...fanOut, { key: 'done', node: 'SQS', wire: 1, reverse: true }];
}

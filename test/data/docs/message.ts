import { tables } from '@riddance/docs'
import { put } from '@riddance/service/http'

put('*', async (context: object, request) => {
    const messageId = request.url.pathStepAt(0)
    const messageCounters = tables<Schema>(context).Counters.messages

    const r = await messageCounters.converge(
        'global',
        d => d.processedMessages.includes(messageId),
        {
            processedMessages: [messageId],
            count: 1,
        },
        d => {
            if (d.processedMessages.length === 8) {
                d.processedMessages.shift()
            }
            d.processedMessages.push(messageId)
            d.count += 1
        },
    )

    return {
        body: { count: r.document.count },
    }
})

type Schema = {
    Counters: {
        messages: {
            global: {
                processedMessages: string[]
                count: number
            }
        }
    }
}

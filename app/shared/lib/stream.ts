export type StreamOptions = {
    onChunk?: (text: string) => void;
    onMessage?: (data: unknown) => void;
    onDone?: (fullText: string) => void;
    onError?: (err: unknown) => void;
    signal?: AbortSignal;
    headers?: Record<string, string>;
};

const postStream = async (url: string, body: unknown, opts: StreamOptions = {}) => {
    const controller = new AbortController();
    const signal = opts.signal ?? controller.signal;

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'text/event-stream',
                ...(opts.headers || {}),
            },
            body: JSON.stringify(body),
            credentials: 'include',
            signal,
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status:  ${res.status}`);
        }

        if (!res.body) {
            const text = await res.text();
            if (opts.onDone) opts.onDone(text);
            return { controller };
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = '';
        let acc = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });

            let nl = buf.indexOf('\n');
            while (nl !== -1) {
                const raw = buf.slice(0, nl);
                const line = raw;
                buf = buf.slice(nl + 1);
                if (line.length > 0) {
                    let payload: string;
                    if (line.startsWith('data:')) {
                        payload = line.slice(5);
                        if (payload.startsWith(' ')) payload = payload.slice(1);
                    } else {
                        payload = line;
                    }

                    if (payload === '[DONE]') {
                        if (opts.onDone) opts.onDone(acc);
                        return { controller };
                    }

                    try {
                        const json = JSON.parse(payload);
                        if (opts.onMessage) opts.onMessage(json);
                        const text = json.content ?? json.delta ?? json.text ?? '';
                        if (typeof text === 'string' && text) {
                            acc += text;
                            if (opts.onChunk) opts.onChunk(text);
                        }
                    } catch (e) {
                        console.log('❌ [stream] JSON parse failed, using raw payload');
                        acc += payload;
                        if (opts.onChunk) opts.onChunk(payload);
                    }
                }
                nl = buf.indexOf('\n');
            }
        }

        if (buf) {
            acc += buf;
            if (opts.onChunk) opts.onChunk(buf);
        }
        if (opts.onDone) opts.onDone(acc);
        return { controller };
    } catch (e) {
        if (opts.onError) opts.onError(e);
        throw e;
    }
};
export default postStream;

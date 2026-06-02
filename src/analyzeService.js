export async function uploadResumeAndDescription(resumeFile, jobDescription) {
  const url = 'http://localhost:5149/api/analyze/upload';
  const formData = new FormData();
  formData.append('resumePdf', resumeFile);
  formData.append('jobDescription', jobDescription);

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const content = await response.text();
    throw new Error(`Upload failed: ${response.status} ${response.statusText}${content ? ` - ${content}` : ''}`);
  }

  const rawText = await response.text();
  return parseAnalyzeResponse(rawText);
}

export function parseAnalyzeResponse(rawText) {
  if (!rawText) {
    return 'No response received from the analysis service.';
  }

  const parsed = tryParseJson(rawText);
  return extractTextPayload(parsed);
}

function tryParseJson(input) {
  try {
    return JSON.parse(input);
  } catch (error) {
    return input;
  }
}

function extractTextPayload(payload) {
  if (typeof payload === 'string') {
    return payload;
  }

  if (Array.isArray(payload)) {
    return payload.map(extractTextPayload).filter(Boolean).join('\n\n');
  }

  if (typeof payload === 'object' && payload !== null) {
    const primary = extractPrimaryPayload(payload);
    if (primary !== payload) {
      return extractTextPayload(primary);
    }
    return JSON.stringify(payload, null, 2);
  }

  return String(payload);
}

function extractPrimaryPayload(json) {
  if (!json || typeof json !== 'object') {
    return json;
  }

  if (Array.isArray(json)) {
    return json;
  }

  const fieldOrder = [
    'skillGap',
    'analysis',
    'result',
    'output',
    'response',
    'data',
    'summary',
    'message',
    'text',
    'body',
    'choices',
  ];

  for (const field of fieldOrder) {
    if (field in json && json[field] != null) {
      const value = json[field];
      if (field === 'choices' && Array.isArray(value) && value.length > 0) {
        if (typeof value[0] === 'string') {
          return value[0];
        }
        if (value[0].message?.content) {
          return value[0].message.content;
        }
        if (value[0].text) {
          return value[0].text;
        }
      }
      return value;
    }
  }

  const stringFields = Object.keys(json).filter((key) => typeof json[key] === 'string');
  if (stringFields.length === 1) {
    return json[stringFields[0]];
  }

  return json;
}

interface GPTAPIResponse {
  stream: ReadableStreamDefaultReader<Uint8Array>;
  text: string;
}

interface APIError extends Error {
  status?: number;
  code?: string;
}

export const callGPTAPI = async (prompt: string): Promise<GPTAPIResponse> => {
  if (!prompt.trim()) {
    throw new Error('Prompt cannot be empty');
  }

  try {
    const response = await fetch('/api/gpt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const error: APIError = new Error(`HTTP error! status: ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    return {
      stream: reader,
      text: ''
    };
    
  } catch (error) {
    console.error('API 호출 중 오류:', error);
    
    // 네트워크 오류 처리
    if (error instanceof TypeError) {
      throw new Error('네트워크 연결을 확인해주세요.');
    }
    
    throw error;
  }
}; 
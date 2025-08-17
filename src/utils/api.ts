export const callGPTAPI = async (prompt: string) => {
  try {
    const response = await fetch('/api/gpt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No reader available');

    return {
      stream: reader,
      text: '' // 초기 텍스트는 비어있음
    };
    
  } catch (error) {
    console.error('API 호출 중 오류:', error);
    throw error;
  }
}; 
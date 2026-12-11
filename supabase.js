// 기존 연결 테스트에서 사용한 sb_publishable_... 값을 아래 따옴표 안에 붙여 넣으세요.
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_10WMdVxTXgxscH030ctdLg_-KxLHCku';
const SUPABASE_URL = 'https://spswjbzgforpdtyglmgo.supabase.co';

export async function submitSurvey(payload) {
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(SUPABASE_PUBLISHABLE_KEY)) {
    throw new Error('운영자가 supabase.js에 프로젝트의 Publishable Key를 입력해야 합니다.');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/rpc/submit_survey', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({p_data: payload}),
      signal: controller.signal
    });
    if (response.status === 429) throw new Error('[RATE] 접속이 많습니다. 잠시 후 다시 시도해 주세요.');
    if (response.status >= 500 || response.status === 408) {
      throw new Error('[WAIT] 저장 결과 확인이 지연되고 있습니다.');
    }
    const result = await response.json();
    if (!response.ok) {
      if (result?.code === 'P0001') throw new Error(result.message);
      if (response.status === 401 || response.status === 403) {
        throw new Error('운영자가 Supabase 공개 키와 설문 함수의 실행 권한을 확인해 주세요.');
      }
      throw new Error('운영자가 Supabase의 설문 설치 SQL과 테이블 구성을 확인해 주세요. (' +
        (result?.code || response.status) + ')');
    }
    if (typeof result?.code !== 'string' || typeof result?.time !== 'string') {
      throw new Error('[WAIT] 확인번호를 다시 확인하고 있습니다.');
    }
    return result;
  } catch (error) {
    if (error instanceof TypeError || error instanceof SyntaxError || error.name === 'AbortError') {
      throw new Error('[WAIT] 네트워크 연결과 저장 결과를 다시 확인합니다.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

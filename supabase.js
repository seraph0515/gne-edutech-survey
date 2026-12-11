import { createClient }
from 'https://esm.sh/@supabase/supabase-js@2'

const client = createClient(
  'https://spswjbzgforpdtyglmgo.supabase.co',
  '여기에 Publishable Key'
)

export async function submitSurvey(d){

  const receipt =
    await client.rpc('next_receipt')

  if(receipt.error)
    throw new Error(receipt.error.message)

  const code = receipt.data

  const time =
    new Date().toLocaleString('ko-KR')

  const response =
    await client
      .from('survey_responses')
      .insert({

        receipt_no: code,

        token: d.token,

        agree: true,

        day: d.day,

        role: d.role,

        org: d.org,

        subject: d.subject,

        age: d.age,

        career: d.career,

        event_score1: d.event[0],

        event_score2: d.event[1]

      })

  if(response.error)
    throw new Error(response.error.message)

  const rows =
    d.selected.map(id => {

      const item =
        window.q.items.find(x=>x.id===id)

      return {

        receipt_no: code,

        service_id: item.id,

        service_group:
          window.q.groups[item.group],

        category: item.cat,

        vendor: item.v,

        service_name: item.s

      }

    })

  const detail =
    await client
      .from('selected_services')
      .insert(rows)

  if(detail.error)
    throw new Error(detail.error.message)

  return {
    code:String(code),
    time
  }
}

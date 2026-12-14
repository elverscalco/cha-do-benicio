// Dados do evento e da confirmação de presença.
export const evento = {
  data: 'Sábado, 06/03/2027',
  hora: '15h',
  // 06/03/2027 às 15h, horário de Brasília
  inicio: new Date('2027-03-06T15:00:00-03:00').getTime(),
  mapa: 'https://maps.app.goo.gl/LiAXj8rLkCBqN4dU7',
}

// Supabase: a chave publicável é feita para ficar no navegador.
// A tabela só aceita inserção (RLS); ninguém de fora lê as respostas.
export const supabase = {
  url: 'https://ooujrmiskxruycbdapty.supabase.co',
  chave: 'sb_publishable_Z7gq-Ziqu172P5AjvrjMeg_N1261kU_',
  tabela: 'cha_benicio_confirmacoes',
}

export const siteOficial = 'https://elverscalco.github.io/cha-do-benicio/'

// Fotos de referência dos produtos, com a página original de cada imagem.
// Adicione novas chaves somente após verificar o produto e o arquivo local.
type Foto = { src: string; fonte: string }
export const fotosPresentes: Record<string, Foto> = {
  "cadeirinha-de-balanco": { src: "/fotos-presentes/cadeirinha-de-balanco.webp", fonte: "https://loja.roteirodasgravidas.com.br/acessorios/cadeira-de-balanco-para-bebe-bouncer-dreamer-2-em-1-joie-0-ate-15kg-cinza-willow" },
  "cueiro": { src: "/fotos-presentes/cueiro.webp", fonte: "https://www.realconforto.com.br/produtos/cueiro-flanelado-manta-azul-menino-estampado-80cmx60cm-com-3-unidades-100-algodao-papi/" },
  "lixeira-antiodor": { src: "/fotos-presentes/lixeira-antiodor.webp", fonte: "https://www.lojagirafinha.com.br/produto/lixeira-antiodor-para-fraldas-buba" },
  "perfume": { src: "/fotos-presentes/perfume.webp", fonte: "https://www.epocacosmeticos.com.br/agua-de-colonia-meu-bebe-100-ml-100-ml-145064/p" },
  "tapete-de-chao": { src: "/fotos-presentes/tapete-de-chao.webp", fonte: "https://www.starbrink.com.br/tapete-infantil-dobravel-animal-party-buba-18090" },
  "toalha-de-banho": { src: "/fotos-presentes/toalha-de-banho.webp", fonte: "https://www.babyenxoval.com.br/toalha-de-banho-felpuda-com-capuz-veludo-baby-azul-amigo-urso/p" },
  "trocador": { src: "/fotos-presentes/trocador.webp", fonte: "https://www.pitutuca.com.br/produtos/trocador-fraldas-bebe-portatil-impermeavel-100-algodao-papi/" },
  "trocador-almofadado": { src: "/fotos-presentes/trocador-almofadado.webp", fonte: "https://shopee.com.br/Trocador-Americano-Para-Beb%C3%AA-V%C3%A1rias-Cores-i.428113666.22296926442" },
  "roupinha-para-o-benicio": { src: "/fotos-presentes/roupinha-para-o-benicio.webp", fonte: "https://www.pipokabebeinfantil.com.br/kit-12-pecas-body-e-calca-bebe-algodao-pagao-canelado-menino-p2812" },
  "brinquedo-educativo": { src: "/fotos-presentes/brinquedo-educativo.webp", fonte: "https://www.bambalalaobrinquedos.com.br/brinquedos-educativos/balde-primeiros-blocos-formas-geometricas-de-encaixe-brinquedo-educativo-para-bebes" },
  "livro-infantil": { src: "/fotos-presentes/livro-infantil.webp", fonte: "https://www.happybooks.com.br/aprendendo----cores-verde---vermelho-/p?skuId=208" },
  "kit-de-higiene": { src: "/fotos-presentes/kit-de-higiene.webp", fonte: "https://www.bichosdaarca.com.br/kit-higiene/kit-higiene-porcelana-com-tampa-de-madeira-3-pecas-branco-bandeja-mdf-retangular" },
  "manta-ou-cobertor": { src: "/fotos-presentes/manta-ou-cobertor.webp", fonte: "https://www.wayfair.com/baby-kids/pdp/cozyhomescollection-cotton-baby-blanket-ozcl1401.html" },
  "fralda-p": { src: "/fotos-presentes/fralda-p.webp", fonte: "https://www.drogasil.com.br/pampers-premium-care-tamanho-pequeno-com-40-tiras.html" },
  "outro-presente-especial": { src: "/fotos-presentes/outro-presente-especial.webp", fonte: "https://www.littlebabyshop.com.au/products/signature-baby-gift-box" },
}

export function chaveFotoPresente(nome: string, categoria?: 'item'|'fralda', tamanho?: string|null): string {
  const texto = categoria === 'fralda' ? 'fralda '+(tamanho || '') : nome
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')
}

export function fotoPresente(nome: string, categoria?: 'item'|'fralda', tamanho?: string|null): Foto|undefined {
  const chave = chaveFotoPresente(nome,categoria,tamanho)
  return Object.prototype.hasOwnProperty.call(fotosPresentes,chave) ? fotosPresentes[chave] : undefined
}

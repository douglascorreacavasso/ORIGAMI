# V15 — correspondência com rotação e escala locais
Modo experimental avalia nove transformações de similaridade local (−8°, 0°, +8° × 0,88, 1, 1,12), amostragem bilinear, candidatos distintos, retorno com transformação inversa e contexto multiescala. Salva rotação e escala na procedência do marco aprovado manualmente. Não é invariância geral à perspectiva. V14 conservador continua padrão; nenhum fallback automático.
## Testes
7 verificações e nove combinações sintéticas. Uma primeira textura periódica gerou somente abstenções; não foi aprovada como recuperação. 45 fotos reais, cinco pontos, sete transformações da mesma foto (1575 cenários), duas políticas (3150 avaliações). Seis condições reaproveitam os pontos V14; combinação rotação+escala é nova. Não há conjunto independente.
| Condição | V14 correto | V14 incorreto | V14 abstenção | V15 correto | V15 incorreto | V15 abstenção |
|---|---:|---:|---:|---:|---:|---:|
 | shift | 83 | 0 | 142 | 81 | 0 | 144 | 
 | dim | 67 | 0 | 158 | 64 | 0 | 161 | 
 | noise | 65 | 0 | 160 | 63 | 0 | 162 | 
 | occlusionTexture | 0 | 0 | 225 | 0 | 0 | 225 | 
 | rotation | 30 | 0 | 195 | 58 | 0 | 167 | 
 | scale | 58 | 0 | 167 | 62 | 1 | 162 | 
 | combined | 21 | 1 | 203 | 64 | 0 | 161 | 
Falsos positivos registrados. Não promover V15 automaticamente. Sem homologação DOM, fotos reais calibradas, motores auxiliares ou treinamento neural. Uso: escolha V15 no seletor de política, revise o marco e execute reprojeção.

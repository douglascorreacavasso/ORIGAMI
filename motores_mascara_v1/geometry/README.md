# Evidência 3D de máscaras, integração OTA + VOTRA

- RGB única: só silhueta; score monocular opcional é relativo, jamais em metros.
- RGB-D: intrínsecos (fx, fy, cx, cy), Z óptico em metros já alinhado à imagem, e máscara booleana do objeto. OTA verifica qualidade e reprojeta. VOTRA avalia qualidade óptica. A camada de visão do produto deve fornecer a máscara ou ROI; este módulo não segmenta automaticamente.
- Estéreo: par já retificado e calibrado; algoritmos OTA e VOTRA reais, discordâncias rejeitadas. São duas estimativas da mesma captura, não sensores independentes.
- Multivista: máscara estática e poses rígidas fornecidas. OTA agrega só voxels vistos em pelo menos duas vistas. Identificadores de captura devem corresponder a observações realmente distintas. Não deduz superfícies ocultas, cortes, vincos ou planificação.
- region_bounds_m é faixa observada P05-P95; não representa medida da máscara inteira. Abaixo da cobertura mínima a faixa fica indisponível.

Prova: `PYTHONPATH=/checkout/OTA:/checkout/VOTRA python test_evidence.py /checkout/ORIGAMI`. Python 3.12, NumPy e OpenCV. Revisões executadas OTA 55d09ce, VOTRA 6225bd7 e ORIGAMI c6d26d7. A prova RGB-D projeta a malha publicada v01-gato sob duas vistas sintéticas; o par estéreo texturizado é um controle separado. Não é captura física nem avaliação de generalização para fotos reais.

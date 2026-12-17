# Cisco Network Simulator

Pratique comandos do Cisco IOS em um terminal simulado no navegador. Escolha um laboratório, consulte a topologia e acompanhe os objetivos conforme configura os dispositivos.

**[Abrir o simulador em português](https://marcosaosf.github.io/cisco-network-simulator/)**

## Escolha um laboratório

| Laboratório | O que você vai praticar |
| --- | --- |
| VLANs | Separar dados e voz nas VLANs 10 e 20, configurar portas de acesso, Port Security e trunk 802.1Q. |
| Wireless | Ativar interfaces de rádio e configurar uma rede com WPA2-PSK. |
| VoIP | Configurar a VLAN de voz e a confiança de QoS para um telefone IP. |

## Primeiro exercício

No laboratório de VLANs, digite um comando por vez no terminal do switch.

```text
enable
configure terminal
vlan 10
name Sales
```

Você acabou de criar a VLAN 10 e dar a ela o nome Sales. Confira a configuração do dispositivo e use o guia de comandos para criar a VLAN 20 com o nome Voice. Acompanhe o progresso no painel de objetivos.

O terminal simula um conjunto de comandos para os exercícios. Reiniciar o laboratório apaga o progresso do cenário.

## Executar localmente

Com Git, Node.js e npm instalados, execute os comandos abaixo e abra o endereço local exibido pelo Vite.

```sh
git clone https://github.com/MarcosAosf/cisco-network-simulator.git
cd cisco-network-simulator
npm ci
npm run dev
```

Use `npm run lint` para verificar o código e `npm run build` para gerar a versão de produção em `dist/`.

## Relatar um problema

[Abra uma issue](https://github.com/MarcosAosf/cisco-network-simulator/issues/new) com o laboratório escolhido, a sequência de comandos, o resultado esperado e o que apareceu no terminal. Use apenas dados fictícios.
#!/usr/bin/env python3
"""
Elios Blog — Gera MP3 de leitura para cada post usando Edge TTS.
Vozes neurais PT-PT da Microsoft (gratuitas, qualidade natural).

Uso:
    python3 scripts/generate-blog-audio.py           # Gera todos
    python3 scripts/generate-blog-audio.py slug-name  # Gera um específico

Requer: pip3 install edge-tts
"""

import json
import re
import sys
import asyncio
import os

import edge_tts

# === Config ===
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS_JSON = os.path.join(BASE_DIR, 'blog', 'posts.json')
CONTENT_DIR = os.path.join(BASE_DIR, 'blog', 'content')
AUDIO_DIR = os.path.join(BASE_DIR, 'assets', 'blog', 'audio')
RATE = '+5%'  # Ligeiramente mais rápido que normal

# === Voz por post ===
# Raquel (feminina) — posts de comunicação, bem-estar, emocionais
# Duarte (masculino) — posts legais, financeiros, formais
VOICE_MAP = {
    # Raquel — tom empático, relacional
    'guarda-partilhada-portugal':       'pt-PT-RaquelNeural',
    'comunicacao-ex-parceiro':          'pt-PT-RaquelNeural',
    'notas-transicao-troca-guarda':     'pt-PT-RaquelNeural',
    'rotina-estavel-duas-casas':        'pt-PT-RaquelNeural',
    'co-parentalidade-positiva':        'pt-PT-RaquelNeural',
    'co-parentalidade-digital':         'pt-PT-RaquelNeural',
    'problemas-comuns-co-parentalidade':'pt-PT-RaquelNeural',
    # Duarte — tom formal, legal/financeiro
    'despesas-partilhadas-separacao':   'pt-PT-DuarteNeural',
    'direitos-criancas-divorcio':       'pt-PT-DuarteNeural',
    'acordo-parental-entendimento':     'pt-PT-DuarteNeural',
    'regulacao-responsabilidades-parentais': 'pt-PT-DuarteNeural',
    'guarda-partilhada-irs':            'pt-PT-DuarteNeural',
    'pensao-alimentos-portugal':        'pt-PT-DuarteNeural',
    'advogado-familia-quando-precisa':  'pt-PT-DuarteNeural',
    'mediacao-familiar-alternativa-tribunal': 'pt-PT-DuarteNeural',
    'psicologo-separacao-familia':      'pt-PT-RaquelNeural',
}
DEFAULT_VOICE = 'pt-PT-RaquelNeural'


def strip_markdown(text):
    """Remove markdown bold/italic."""
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)
    text = re.sub(r'\*(.+?)\*', r'\1', text)
    return text


def extract_text(content_json):
    """Extrai texto limpo das secções do post."""
    parts = []
    for s in content_json.get('sections', []):
        stype = s.get('type', '')
        if stype in ('text', 'heading', 'subheading', 'quote'):
            text = strip_markdown(s.get('content', ''))
            if stype in ('heading', 'subheading'):
                text = text + '.'  # Pausa natural após títulos
            parts.append(text)
        elif stype in ('list', 'ordered-list'):
            for item in s.get('items', []):
                parts.append(strip_markdown(item))
    return ' '.join(parts)


async def generate_audio(slug, text, voice):
    """Gera MP3 para um post."""
    output = os.path.join(AUDIO_DIR, f'{slug}.mp3')
    comm = edge_tts.Communicate(text, voice, rate=RATE)
    await comm.save(output)
    size_kb = os.path.getsize(output) / 1024
    print(f'  OK: {slug}.mp3 ({size_kb:.0f}KB) — {voice.split("-")[2]}')
    return output


async def main():
    os.makedirs(AUDIO_DIR, exist_ok=True)

    # Load posts index
    with open(POSTS_JSON, 'r', encoding='utf-8') as f:
        posts_data = json.load(f)

    # Filter to specific slug if provided
    target_slug = sys.argv[1] if len(sys.argv) > 1 else None
    posts = posts_data['posts']
    if target_slug:
        posts = [p for p in posts if p['slug'] == target_slug]
        if not posts:
            print(f'Erro: slug "{target_slug}" não encontrado em posts.json')
            sys.exit(1)

    print(f'A gerar áudio para {len(posts)} post(s)...\n')

    ok = 0
    errors = 0
    for post in posts:
        slug = post['slug']
        content_file = os.path.join(CONTENT_DIR, f'{slug}.json')

        if not os.path.exists(content_file):
            print(f'  SKIP: {slug} (sem ficheiro de conteúdo)')
            continue

        with open(content_file, 'r', encoding='utf-8') as f:
            content = json.load(f)

        text = extract_text(content)
        if not text:
            print(f'  SKIP: {slug} (sem texto)')
            continue

        voice = VOICE_MAP.get(slug, DEFAULT_VOICE)
        try:
            await generate_audio(slug, text, voice)
            ok += 1
        except Exception as e:
            print(f'  ERRO: {slug} — {e}')
            errors += 1

    print(f'\nConcluído: {ok} OK, {errors} erros')


if __name__ == '__main__':
    asyncio.run(main())

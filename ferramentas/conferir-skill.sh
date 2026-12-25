#!/bin/sh
# Examina uma skill com o SkillSpector (NVIDIA) antes de instalar. Uso: sh ferramentas/conferir-skill.sh <pasta>
set -e
versao=c41a67a6e4a1832d0af964e4880f3f930863f602
exec uvx --from "git+https://github.com/NVIDIA/SkillSpector@$versao" skillspector scan "$1" --no-llm --format "${2:-markdown}"

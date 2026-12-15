#!/bin/sh
# hornea todas las Pesadillas en paralelo (unos 3 min): sh tools/blender/pesadillas/todas.sh [nombres] · después: npm run trajes t_p_
cd "$(dirname "$0")"; B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"; F=../../../tmp-fotos-pesadillas; mkdir -p $F
for n in ${*:-apretados atrasado balon sirena dearriba jauria manoteo recorrido camilla horapunta}; do "$B" -b -P hacer.py -- $n "$(pwd -W 2>/dev/null || pwd)/$F/ctl-$n.png" > $F/$n.log 2>&1 & done; wait; grep -h "Error\|== " $F/*.log | cut -c1-200

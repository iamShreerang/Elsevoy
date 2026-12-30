import test from 'node:test'
import assert from 'node:assert/strict'
import {classify} from '../app/dialogue.ts'
for(const [input,expected] of [
 ['I feel ignored by my partner','talk'],['I am scared of my partner','safety'],
 ['My girlfriend wants us to move to Pune for work','couple'],
 ['Start a business while working','business'],['Move abroad','move'],
 ['Change jobs','career'],['I am unsure','other']
]) test(input,()=>assert.equal(classify(input),expected))

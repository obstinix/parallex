import { test } from 'node:test';
import { fallsInTime } from './cloth.ts';

test('cloth 1440 by 900: it resists, stops when let go, and comes down at the fifth or sixth of eight pulls', () => fallsInTime(1440, 900));

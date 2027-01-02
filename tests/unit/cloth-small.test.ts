import { test } from 'node:test';
import { fallsInTime } from './cloth.ts';

test('cloth 1024 by 768: it resists, stops when let go, and comes down at the fifth or sixth of eight pulls', () => fallsInTime(1024, 768));

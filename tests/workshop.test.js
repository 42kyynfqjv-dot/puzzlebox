import {exercise} from './craft.js';
import {keyshop} from '../engine/third/keyshop.js';
import {readKeys} from '../engine/third/read-keys.js';
exercise('keys',keyshop,readKeys);
import {objects} from '../engine/third/objects.js';
import {readObjects} from '../engine/third/read-objects.js';
exercise('objects',objects,readObjects);

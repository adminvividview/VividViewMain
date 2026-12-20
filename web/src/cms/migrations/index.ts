import * as migration_20261220_080523_initial from './20261220_080523_initial';

export const migrations = [
  {
    up: migration_20261220_080523_initial.up,
    down: migration_20261220_080523_initial.down,
    name: '20261220_080523_initial'
  },
];

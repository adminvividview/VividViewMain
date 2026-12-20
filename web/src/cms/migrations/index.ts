import * as migration_20261220_083140_initial from './20261220_083140_initial';

export const migrations = [
  {
    up: migration_20261220_083140_initial.up,
    down: migration_20261220_083140_initial.down,
    name: '20261220_083140_initial'
  },
];

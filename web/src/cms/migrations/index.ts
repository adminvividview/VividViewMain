import * as migration_20261220_083140_initial from './20261220_083140_initial';
import * as migration_20261220_120000_lock_public_api from './20261220_120000_lock_public_api';
import * as migration_20261220_162301_media_storage from './20261220_162301_media_storage';

export const migrations = [
  {
    up: migration_20261220_083140_initial.up,
    down: migration_20261220_083140_initial.down,
    name: '20261220_083140_initial',
  },
  {
    up: migration_20261220_120000_lock_public_api.up,
    down: migration_20261220_120000_lock_public_api.down,
    name: '20261220_120000_lock_public_api',
  },
  {
    up: migration_20261220_162301_media_storage.up,
    down: migration_20261220_162301_media_storage.down,
    name: '20261220_162301_media_storage'
  },
];

import '../../app/resources/styles/style.css';
import {readTheme} from '../../app/src/theme/theme';
import {readLayout} from '../../app/src/layout/layout';
import {spritePage} from './sprite-page';
import {SPRITE_PAGE_GLOBAL} from './sprite-request';

Object.assign(window, {
  [SPRITE_PAGE_GLOBAL]: spritePage(readTheme(), readLayout().board),
});

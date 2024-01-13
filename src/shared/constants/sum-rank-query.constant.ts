import socketPort from 'src/config/env';
import { OrderStatus, RewardStatus } from 'src/enums';
const config = socketPort();

export const SUM_RANK_COMITION = `SELECT user.id, user.name, user.avatar as img, COALESCE(SUM(reward.amount), 0) AS omset 
                               FROM user
                               JOIN reward ON user.id = reward.user_id
                               JOIN order_item ON reward.order_item_id = order_item.id
                               JOIN ${config.databaseName}.order ON order_item.order_id = ${config.databaseName}.order.id
                               CROSS JOIN ${config.databaseName}.widget_top_affiliate w
                               WHERE reward.status NOT IN('${RewardStatus.CANCELED}')
                                AND reward.level <= w.margin_level_comition
                                AND reward.created_at >= w.start 
                                AND reward.created_at <= w.end 
                                AND ${config.databaseName}.order.status 
                                NOT IN('${OrderStatus.PENDING}', '${OrderStatus.NEW}')
                               GROUP BY user.id
                               ORDER BY omset DESC;`;

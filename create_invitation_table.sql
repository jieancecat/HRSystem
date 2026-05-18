CREATE DATABASE IF NOT EXISTS hr_system;
USE hr_system;

CREATE TABLE IF NOT EXISTS `chat_group_invitation` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `group_id` bigint(20) NOT NULL COMMENT '群ID',
  `inviter_id` bigint(20) NOT NULL COMMENT '邀请人ID',
  `invitee_id` bigint(20) NOT NULL COMMENT '被邀请人ID',
  `status` tinyint(1) DEFAULT 0 COMMENT '邀请状态：0-待处理，1-已接受，2-已拒绝',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_group_invitee` (`group_id`,`invitee_id`),
  KEY `idx_group` (`group_id`),
  KEY `idx_invitee` (`invitee_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='群成员邀请表';

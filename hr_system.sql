-- MySQL dump 10.13  Distrib 5.7.24, for macos10.14 (x86_64)
--
-- Host: localhost    Database: hr_system
-- ------------------------------------------------------
-- Server version	5.7.24

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `chat_group`
--

DROP TABLE IF EXISTS `chat_group`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `chat_group` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '群ID',
  `group_name` varchar(100) NOT NULL COMMENT '群名称',
  `group_avatar` varchar(255) DEFAULT NULL COMMENT '群头像',
  `creator_id` bigint(20) NOT NULL COMMENT '创建者ID',
  `member_count` int(11) DEFAULT '1' COMMENT '成员数量',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_creator` (`creator_id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COMMENT='群聊表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_group`
--

LOCK TABLES `chat_group` WRITE;
/*!40000 ALTER TABLE `chat_group` DISABLE KEYS */;
INSERT INTO `chat_group` VALUES (1,'测试群聊','blob:http://localhost:5173/b2b31102-bac7-47e1-89c5-bf8dab19648a',1,3,'2026-03-25 21:19:15'),(14,'测试群聊','',1,4,'2026-03-31 00:32:42');
/*!40000 ALTER TABLE `chat_group` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_group_member`
--

DROP TABLE IF EXISTS `chat_group_member`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `chat_group_member` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `group_id` bigint(20) NOT NULL COMMENT '群ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `join_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_group_user` (`group_id`,`user_id`),
  KEY `idx_group` (`group_id`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COMMENT='群成员表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_group_member`
--

LOCK TABLES `chat_group_member` WRITE;
/*!40000 ALTER TABLE `chat_group_member` DISABLE KEYS */;
INSERT INTO `chat_group_member` VALUES (1,1,1,NULL),(2,1,4,NULL),(3,1,5,NULL),(26,14,1,NULL),(27,14,2,NULL),(28,14,3,NULL),(29,14,4,NULL);
/*!40000 ALTER TABLE `chat_group_member` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_message`
--

DROP TABLE IF EXISTS `chat_message`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `chat_message` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '消息ID',
  `sender_id` bigint(20) NOT NULL COMMENT '发送者ID',
  `receiver_id` bigint(20) NOT NULL COMMENT '接收者ID（用户ID或群ID）',
  `content` text NOT NULL COMMENT '消息内容',
  `message_type` int(11) NOT NULL DEFAULT '0' COMMENT '消息类型：0-单聊 1-群聊',
  `content_type` int(11) NOT NULL DEFAULT '0' COMMENT '内容类型：0-文本 1-图片 2-文件',
  `status` int(11) DEFAULT '0' COMMENT '状态：0-未读 1-已读',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (`id`),
  KEY `idx_sender` (`sender_id`),
  KEY `idx_receiver` (`receiver_id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='聊天消息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_message`
--

LOCK TABLES `chat_message` WRITE;
/*!40000 ALTER TABLE `chat_message` DISABLE KEYS */;
/*!40000 ALTER TABLE `chat_message` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `process_application`
--

DROP TABLE IF EXISTS `process_application`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `process_application` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `process_no` varchar(50) NOT NULL COMMENT '流程编号',
  `process_type` varchar(50) NOT NULL COMMENT '流程类型(leave:请假, expense:报销, etc)',
  `title` varchar(200) NOT NULL COMMENT '流程标题',
  `description` varchar(500) DEFAULT NULL COMMENT '流程描述',
  `details` text COMMENT '流程详情(JSON格式)',
  `applicant_id` bigint(20) NOT NULL COMMENT '申请人ID',
  `applicant_name` varchar(100) NOT NULL COMMENT '申请人姓名',
  `dept_id` bigint(20) DEFAULT NULL COMMENT '部门ID',
  `dept_name` varchar(100) DEFAULT NULL COMMENT '部门名称',
  `priority` int(11) DEFAULT '0' COMMENT '优先级(0:普通,1:紧急,2:特急)',
  `status` int(11) DEFAULT '0' COMMENT '状态(0:待提交,1:审批中,2:已完成,3:已拒绝,4:已取消)',
  `approver_ids` varchar(500) DEFAULT NULL COMMENT '审批人ID列表,逗号分隔',
  `approver_names` varchar(500) DEFAULT NULL COMMENT '审批人姓名列表,逗号分隔',
  `cc_user_ids` varchar(500) DEFAULT NULL COMMENT '抄送人ID列表',
  `cc_user_names` varchar(500) DEFAULT NULL COMMENT '抄送人姓名列表',
  `current_approver_id` bigint(20) DEFAULT NULL COMMENT '当前审批人ID',
  `current_approver_name` varchar(100) DEFAULT NULL COMMENT '当前审批人姓名',
  `approval_stage` int(11) DEFAULT '1' COMMENT '当前审批阶段',
  `current_node` int(11) DEFAULT '1' COMMENT '当前审批节点',
  `total_nodes` int(11) DEFAULT '1' COMMENT '总审批节点数',
  `process_time` datetime DEFAULT NULL COMMENT '流程完成时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `submit_time` datetime DEFAULT NULL COMMENT '提交时间',
  `complete_time` datetime DEFAULT NULL COMMENT '完成时间',
  `is_archived` int(11) DEFAULT '0' COMMENT '是否归档：0-未归档 1-已归档',
  `archive_time` datetime DEFAULT NULL COMMENT '归档时间',
  PRIMARY KEY (`id`),
  KEY `idx_applicant` (`applicant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_process_no` (`process_no`),
  KEY `idx_current_approver` (`current_approver_id`),
  KEY `idx_submit_time` (`submit_time`),
  KEY `idx_complete_time` (`complete_time`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COMMENT='流程申请表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `process_application`
--

LOCK TABLES `process_application` WRITE;
/*!40000 ALTER TABLE `process_application` DISABLE KEYS */;
INSERT INTO `process_application` VALUES (1,'PROC2024010001','leave','张三的年假申请',NULL,'{\"leaveType\":\"annual\",\"dateRange\":[\"2024-01-10\",\"2024-01-15\"],\"days\":5,\"reason\":\"年度休假\"}',1,'管理员',1,'技术部',0,1,'2,3','张三,李四','4,5','王五,赵六',2,NULL,1,1,2,NULL,'2024-01-01 10:00:00','2026-01-08 21:22:15',NULL,NULL,0,NULL),(2,'PROC2024010002','expense','李四的差旅费报销',NULL,'{\"expenseType\":\"travel\",\"amount\":2500.00,\"reason\":\"北京出差交通住宿费\"}',2,'张三',2,'市场部',1,1,'1,3','管理员,李四','4','王五',3,'李四',2,1,2,NULL,'2024-01-02 14:30:00','2026-01-09 16:49:21',NULL,NULL,0,NULL),(3,'PROC2024010003','overtime','王五的加班申请',NULL,'{\"date\":\"2024-01-03\",\"hours\":3,\"reason\":\"项目上线紧急支持\"}',3,'李四',3,'财务部',0,0,'1,2','管理员,张三',NULL,NULL,1,NULL,1,1,2,NULL,'2024-01-03 09:15:00','2026-01-08 21:22:15',NULL,NULL,0,NULL),(4,'PROC2024010004','purchase','赵六的办公用品采购',NULL,'{\"items\":[{\"name\":\"笔记本\",\"quantity\":10},{\"name\":\"笔\",\"quantity\":50}],\"totalAmount\":500.00,\"reason\":\"日常办公用品补充\"}',4,'王五',1,'技术部',0,2,'1','管理员','2,3','张三,李四',1,NULL,2,2,1,'2024-01-04 16:00:00','2024-01-04 11:20:00','2026-01-08 21:22:15',NULL,NULL,0,NULL),(5,'PROC2024010005','resign','孙七的离职申请',NULL,'{\"lastWorkDate\":\"2024-02-01\",\"reason\":\"个人发展需要\",\"handoverUser\":\"周八\"}',5,'赵六',4,'人事部',2,3,'1,2,3','管理员,张三,李四','4','王五',1,NULL,1,1,3,NULL,'2024-01-05 16:45:00','2026-01-08 21:22:15',NULL,NULL,0,NULL),(8,'LEAVE202601087353','leave','年假请假申请',NULL,'{\"leaveType\":\"annual\",\"dateRange\":[],\"days\":1,\"reason\":\"\"}',1,'系统管理员',1,'总公司',1,4,'1,4','系统管理员,王五','4,5','王五,赵六',1,'系统管理员',1,1,2,NULL,'2026-01-08 21:26:18','2026-01-09 16:09:46','2026-01-08 21:26:18',NULL,0,NULL),(9,'PUR202601089493','purchase','物品采购',NULL,'{\"items\":[],\"totalAmount\":0,\"reason\":\"\",\"files\":[]}',1,'系统管理员',1,'总公司',1,4,'4,1','系统管理员,王五','35,29','在职员工03,测试用户1',4,'系统管理员',1,1,2,NULL,'2026-01-08 22:38:45','2026-01-09 16:09:43','2026-01-08 22:38:45',NULL,0,NULL);
/*!40000 ALTER TABLE `process_application` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `process_approval`
--

DROP TABLE IF EXISTS `process_approval`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `process_approval` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `process_id` bigint(20) NOT NULL COMMENT '流程ID',
  `approver_id` bigint(20) NOT NULL COMMENT '审批人ID',
  `approver_name` varchar(100) NOT NULL COMMENT '审批人姓名',
  `approver_role` varchar(50) DEFAULT NULL COMMENT '审批人角色',
  `node_number` int(11) DEFAULT '1' COMMENT '审批节点',
  `stage` int(11) DEFAULT NULL COMMENT '审批阶段',
  `result` int(11) DEFAULT NULL COMMENT '审批结果(1:同意,2:拒绝)',
  `comment` text COMMENT '审批意见',
  `attachments` text COMMENT '附件路径（JSON数组）',
  `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_process` (`process_id`),
  KEY `idx_approver` (`approver_id`),
  KEY `idx_stage` (`stage`),
  KEY `idx_update_time` (`update_time`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COMMENT='流程审批记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `process_approval`
--

LOCK TABLES `process_approval` WRITE;
/*!40000 ALTER TABLE `process_approval` DISABLE KEYS */;
INSERT INTO `process_approval` VALUES (1,4,1,'管理员',NULL,1,1,1,'同意采购',NULL,'2024-01-04 14:00:00','2026-01-04 15:18:12','2026-01-08 21:26:07'),(2,4,2,'张三',NULL,2,2,1,'已确认',NULL,'2024-01-04 15:30:00','2026-01-04 15:18:12','2026-01-08 21:26:07'),(3,1,2,'张三',NULL,1,1,1,'同意请假',NULL,'2024-01-01 11:00:00','2026-01-04 15:18:12','2026-01-08 21:26:07'),(4,8,1,'系统管理员',NULL,1,1,0,NULL,NULL,NULL,'2026-01-08 21:26:18','2026-01-08 21:26:18'),(5,8,4,'王五',NULL,1,2,0,NULL,NULL,NULL,'2026-01-08 21:26:18','2026-01-08 21:26:18'),(6,9,4,'系统管理员',NULL,1,1,0,NULL,NULL,NULL,'2026-01-08 22:38:45','2026-01-08 22:38:45'),(7,9,1,'王五',NULL,1,2,0,NULL,NULL,NULL,'2026-01-08 22:38:45','2026-01-08 22:38:45');
/*!40000 ALTER TABLE `process_approval` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_dept`
--

DROP TABLE IF EXISTS `sys_dept`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_dept` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '部门ID',
  `dept_name` varchar(50) NOT NULL COMMENT '部门名称',
  `parent_id` bigint(20) DEFAULT '0' COMMENT '父部门ID',
  `order_num` int(11) DEFAULT '0' COMMENT '显示顺序',
  `leader` varchar(50) DEFAULT NULL COMMENT '负责人',
  `phone` varchar(20) DEFAULT NULL COMMENT '联系电话',
  `email` varchar(50) DEFAULT NULL COMMENT '邮箱',
  `status` tinyint(4) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COMMENT='部门表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_dept`
--

LOCK TABLES `sys_dept` WRITE;
/*!40000 ALTER TABLE `sys_dept` DISABLE KEYS */;
INSERT INTO `sys_dept` VALUES (1,'总公司',0,1,'总公司负责人','13800000000',NULL,0,'2025-12-27 15:24:21','2026-01-10 20:08:12'),(2,'技术部',1,1,'技术部经理','13800138000',NULL,0,'2025-12-27 15:24:21','2026-01-10 20:08:12'),(3,'人事部',1,2,'人事部经理','13800138002','hr@hr.com',0,'2025-12-27 15:24:21','2026-01-10 20:08:12'),(4,'财务部',1,3,'财务部经理','13800138001',NULL,0,'2025-12-27 15:24:21','2026-01-10 20:08:12'),(5,'市场部',1,4,'王五','13800138003','market@hr.com',0,'2026-01-01 16:41:11','2026-01-01 16:41:11'),(6,'研发部',2,1,'赵六','13800138004','dev@hr.com',0,'2026-01-01 16:41:11','2026-01-01 16:41:11'),(7,'测试部',2,2,'钱七','13800138005','test@hr.com',0,'2026-01-01 16:41:11','2026-01-01 16:41:11'),(8,'销售部',1,5,'孙八','13800138006','sales@hr.com',0,'2026-01-01 16:41:11','2026-01-01 16:41:11'),(9,'运维部',2,3,'周九','13800138007','ops@hr.com',0,'2026-01-01 16:41:11','2026-01-01 16:41:11');
/*!40000 ALTER TABLE `sys_dept` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_employee_info`
--

DROP TABLE IF EXISTS `sys_employee_info`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_employee_info` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `employee_no` varchar(50) DEFAULT NULL COMMENT '员工编号',
  `position` varchar(100) DEFAULT NULL COMMENT '职位',
  `gender` tinyint(4) DEFAULT '0' COMMENT '性别 (0:未知 1:男 2:女)',
  `birthday` date DEFAULT NULL COMMENT '出生日期',
  `id_card` varchar(20) DEFAULT NULL COMMENT '身份证号',
  `education` varchar(50) DEFAULT NULL COMMENT '最高学历',
  `entry_date` date DEFAULT NULL COMMENT '入职日期',
  `work_date` date DEFAULT NULL COMMENT '参加工作时间',
  `contract_type` varchar(50) DEFAULT NULL COMMENT '合同类型',
  `contract_start_date` date DEFAULT NULL COMMENT '合同开始日期',
  `contract_end_date` date DEFAULT NULL COMMENT '合同结束日期',
  `emergency_contact` varchar(50) DEFAULT NULL COMMENT '紧急联系人',
  `emergency_phone` varchar(20) DEFAULT NULL COMMENT '紧急联系电话',
  `work_location` varchar(200) DEFAULT NULL COMMENT '工作地点',
  `address` varchar(200) DEFAULT NULL COMMENT '家庭住址',
  `bank_name` varchar(100) DEFAULT NULL COMMENT '开户银行',
  `bank_account` varchar(50) DEFAULT NULL COMMENT '银行账号',
  `annual_leave` decimal(5,1) DEFAULT '0.0' COMMENT '年假余额',
  `sick_leave` decimal(5,1) DEFAULT '0.0' COMMENT '病假余额',
  `attendance_rate` decimal(5,2) DEFAULT '0.00' COMMENT '最近出勤率',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `employee_no` (`employee_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_employee_no` (`employee_no`),
  CONSTRAINT `sys_employee_info_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `sys_user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COMMENT='员工信息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_employee_info`
--

LOCK TABLES `sys_employee_info` WRITE;
/*!40000 ALTER TABLE `sys_employee_info` DISABLE KEYS */;
INSERT INTO `sys_employee_info` VALUES (1,2,'EMP001','HR经理',1,'1990-05-15','110101199005151234','硕士','2018-06-01',NULL,'正式合同','2023-01-01','2026-12-31','李四','13800138001','总部A座','北京市朝阳区',NULL,NULL,10.0,15.0,95.50,NULL,'2026-01-02 15:48:24','2026-01-02 15:48:24'),(2,3,'EMP002','财务专员',1,'1992-08-20','110101199208201235','本科','2020-03-15',NULL,'正式合同','2023-01-01','2025-12-31','王五','13800138003','总部B座','北京市海淀区',NULL,NULL,8.0,15.0,90.00,NULL,'2026-01-02 15:48:24','2026-01-02 15:48:24'),(3,1,NULL,NULL,1,'2003-02-14',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'蔡徐坤','1234567890',NULL,'浙江省湖州市',NULL,NULL,0.0,0.0,0.00,NULL,'2026-01-10 16:55:09','2026-01-10 16:55:09');
/*!40000 ALTER TABLE `sys_employee_info` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_file`
--

DROP TABLE IF EXISTS `sys_file`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_file` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `original_name` varchar(255) NOT NULL COMMENT '原始文件名',
  `file_name` varchar(255) NOT NULL COMMENT '存储文件名',
  `file_path` varchar(500) NOT NULL COMMENT '文件路径',
  `file_type` varchar(50) DEFAULT NULL COMMENT '文件类型(image/document/video/archive/other)',
  `file_size` bigint(20) DEFAULT NULL COMMENT '文件大小(字节)',
  `mime_type` varchar(100) DEFAULT NULL COMMENT 'MIME类型',
  `upload_user_id` bigint(20) DEFAULT NULL COMMENT '上传用户ID',
  `upload_user_name` varchar(100) DEFAULT NULL COMMENT '上传用户姓名',
  `department_id` bigint(20) DEFAULT NULL COMMENT '部门ID',
  `department_name` varchar(100) DEFAULT NULL COMMENT '部门名称',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `download_count` int(11) DEFAULT '0' COMMENT '下载次数',
  `view_count` int(11) DEFAULT '0' COMMENT '查看次数',
  `deleted` int(11) DEFAULT '0' COMMENT '删除标记(0:正常 1:删除)',
  `status` int(11) DEFAULT '2' COMMENT '状态(0:私有 1:部门共享 2:全员共享)',
  `tags` varchar(500) DEFAULT NULL COMMENT '标签,多个用逗号分隔',
  `description` text COMMENT '文件描述',
  PRIMARY KEY (`id`),
  KEY `idx_upload_user` (`upload_user_id`),
  KEY `idx_department` (`department_id`),
  KEY `idx_file_type` (`file_type`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COMMENT='文件管理表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_file`
--

LOCK TABLES `sys_file` WRITE;
/*!40000 ALTER TABLE `sys_file` DISABLE KEYS */;
INSERT INTO `sys_file` VALUES (1,'实践03-Vue3 基础综合实践-简易学生信息表.md','8ee7956c-51f4-4b6f-9f61-2ddab151ed36.md','8ee7956c-51f4-4b6f-9f61-2ddab151ed36.md','other',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-09 23:10:53','2026-01-10 14:08:33',0,0,1,2,'实践','基础综合实践-简易学生信息表.md'),(2,'实践03-Vue3 基础综合实践-简易学生信息表.md','20c8e63c-adb0-442b-bb6a-4945140ca343.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/20c8e63c-adb0-442b-bb6a-4945140ca343.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:26:20','2026-01-10 14:42:42',0,0,1,2,'实践','Vue3 基础综合实践-简易学生信息表'),(3,'实践03-Vue3 基础综合实践-简易学生信息表.md','8e4edfff-acd6-4a02-919f-97312ed0e118.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/8e4edfff-acd6-4a02-919f-97312ed0e118.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:26:42','2026-01-10 14:42:40',0,0,1,2,'实践','Vue3 基础综合实践-简易学生信息表'),(4,'实践03-Vue3 基础综合实践-简易学生信息表.md','9040af01-7c0e-4c01-8d0e-7c9a2b3af563.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/9040af01-7c0e-4c01-8d0e-7c9a2b3af563.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:26:53','2026-01-10 14:42:37',0,0,1,2,'实践','Vue3 基础综合实践-简易学生信息表'),(5,'实践03-Vue3 基础综合实践-简易学生信息表.md','b9a49580-39e7-414b-a179-4f19a7a55546.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/b9a49580-39e7-414b-a179-4f19a7a55546.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:43:23','2026-01-10 14:46:46',0,0,1,2,'实践','Vue3 基础综合实践-简易学生信息表'),(6,'实践03-Vue3 基础综合实践-简易学生信息表.md','03306ebe-1a03-4dfc-8354-814d34065eee.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/03306ebe-1a03-4dfc-8354-814d34065eee.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:44:00','2026-01-10 14:46:42',0,0,1,2,'实践','Vue3 基础综合实践-简易学生信息表'),(7,'实践03-Vue3 基础综合实践-简易学生信息表.md','5b99bb46-2e1f-4784-8160-6d6cfc18da40.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/5b99bb46-2e1f-4784-8160-6d6cfc18da40.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:44:40','2026-01-10 14:46:36',0,0,1,2,'实践','Vue3 基础综合实践-简易学生信息表'),(8,'实践03-Vue3 基础综合实践-简易学生信息表.md','4404d0a5-e814-4912-a0cb-12ad2dd3806e.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/4404d0a5-e814-4912-a0cb-12ad2dd3806e.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:47:42','2026-01-10 14:48:28',0,0,1,2,'实践','Vue3 基础综合实践-简易学生信息表'),(9,'实践03-Vue3 基础综合实践-简易学生信息表.md','1c61416b-5966-4087-923f-6dbd037c6456.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/1c61416b-5966-4087-923f-6dbd037c6456.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 14:58:12','2026-01-10 14:58:54',0,1,1,2,'实践','基础综合实践-简易学生信息表'),(10,'实践03-Vue3 基础综合实践-简易学生信息表.md','ec537015-9e54-459c-b51a-cd80c787fc12.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/ec537015-9e54-459c-b51a-cd80c787fc12.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 15:02:53','2026-01-10 15:03:01',0,0,1,2,'实践3','Vue3 基础综合实践-简易学生信息表'),(11,'实践03-Vue3 基础综合实践-简易学生信息表.md','e3324cf5-d1ae-4399-9dcc-f4cdb70bdd3f.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/e3324cf5-d1ae-4399-9dcc-f4cdb70bdd3f.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 15:20:43','2026-01-10 15:20:46',0,0,1,2,'实践3','Vue3 基础综合实践-简易学生信息表'),(12,'实践03-Vue3 基础综合实践-简易学生信息表.md','abe80375-06f5-42bb-af73-6fe9c51110f3.md','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/abe80375-06f5-42bb-af73-6fe9c51110f3.md','document',3551,'text/markdown',1,'admin',NULL,NULL,'2026-01-10 15:21:04','2026-01-10 15:24:51',1,8,0,1,'实践3','Vue3 基础综合实践-简易学生信息表'),(13,'hr_system_backup_20260110.sql','9d4a39d1-632c-4f05-971b-2c198f6759a9.sql','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/9d4a39d1-632c-4f05-971b-2c198f6759a9.sql','other',44802,'application/octet-stream',1,'admin',NULL,NULL,'2026-01-10 21:36:11','2026-01-10 21:36:11',0,0,0,0,'sql','hr_system_backup_20260110'),(14,'证件照.jpg','6a82112c-f86d-431f-be30-c3facff27bb5.jpg','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/6a82112c-f86d-431f-be30-c3facff27bb5.jpg','image',222833,'image/jpeg',1,'admin',NULL,NULL,'2026-03-24 20:48:37','2026-04-01 14:10:45',0,0,1,2,NULL,NULL),(15,'证件照.jpg','cb512298-6326-43c0-b28e-e2f5e5ca5bdc.jpg','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/cb512298-6326-43c0-b28e-e2f5e5ca5bdc.jpg','image',222833,'image/jpeg',1,'admin',NULL,NULL,'2026-03-25 15:16:39','2026-03-30 17:00:13',0,0,1,2,NULL,NULL),(16,'证件照.jpg','78aa8fe8-d703-40f6-accd-e82e9d3421d6.jpg','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/78aa8fe8-d703-40f6-accd-e82e9d3421d6.jpg','image',222833,'image/jpeg',1,'admin',NULL,NULL,'2026-03-25 15:16:51','2026-03-30 17:00:11',0,0,1,2,NULL,NULL),(17,'证件照.jpg','af1bbc95-7bc3-45b9-9f4c-b8ebf004c51a.jpg','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/af1bbc95-7bc3-45b9-9f4c-b8ebf004c51a.jpg','image',222833,'image/jpeg',1,'admin',NULL,NULL,'2026-03-25 15:27:02','2026-03-30 17:00:09',0,0,1,2,NULL,NULL),(18,'test.txt','2a8067a5-5243-45fc-ba7b-689061758dbb.txt','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/2a8067a5-5243-45fc-ba7b-689061758dbb.txt','document',5,'text/plain',1,'admin',NULL,NULL,'2026-04-01 14:01:48','2026-04-01 14:04:17',0,0,1,2,NULL,NULL),(19,'证件照.jpg','228f3070-0503-45b4-9d2a-cb8080e4ec19.jpg','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/228f3070-0503-45b4-9d2a-cb8080e4ec19.jpg','image',222833,'image/jpeg',1,'admin',NULL,NULL,'2026-04-01 14:04:01','2026-04-01 14:04:12',0,1,1,2,NULL,NULL),(20,'证件照.jpg','a4cb761f-cce8-4ae7-ade1-039e7003c0a3.jpg','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/a4cb761f-cce8-4ae7-ade1-039e7003c0a3.jpg','image',222833,'image/jpeg',1,'admin',NULL,NULL,'2026-04-01 14:08:06','2026-04-01 14:08:12',0,1,1,0,NULL,NULL),(21,'证件照.jpg','407ca147-4d08-474b-8e42-df4d162e1971.jpg','/Users/lijunjie/Documents/HRSystem/backend/hr-backend/uploads/407ca147-4d08-474b-8e42-df4d162e1971.jpg','image',222833,'image/jpeg',1,'admin',NULL,NULL,'2026-04-01 14:10:36','2026-04-01 14:10:36',0,1,0,0,NULL,NULL);
/*!40000 ALTER TABLE `sys_file` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_menu`
--

DROP TABLE IF EXISTS `sys_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_menu` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '菜单ID',
  `menu_name` varchar(50) NOT NULL COMMENT '菜单名称',
  `parent_id` bigint(20) DEFAULT '0' COMMENT '父菜单ID',
  `order_num` int(11) DEFAULT '0' COMMENT '显示顺序',
  `path` varchar(200) DEFAULT NULL COMMENT '路由地址',
  `component` varchar(255) DEFAULT NULL COMMENT '组件路径',
  `menu_type` char(1) DEFAULT 'C' COMMENT '菜单类型（M目录 C菜单 F按钮）',
  `perms` varchar(100) DEFAULT NULL COMMENT '权限标识',
  `icon` varchar(100) DEFAULT NULL COMMENT '菜单图标',
  `status` tinyint(4) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_menu_type` (`menu_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COMMENT='菜单权限表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_menu`
--

LOCK TABLES `sys_menu` WRITE;
/*!40000 ALTER TABLE `sys_menu` DISABLE KEYS */;
INSERT INTO `sys_menu` VALUES (1,'系统管理',0,1,'/system','Layout','M',NULL,'system',1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(2,'用户管理',1,1,'user','system/user/index','C','system:user:list','user',1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(3,'角色管理',1,2,'role','system/role/index','C','system:role:list','role',1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(4,'菜单管理',1,3,'menu','system/menu/index','C','system:menu:list','menu',1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(5,'部门管理',1,4,'dept','system/dept/index','C','system:dept:list','tree',1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(6,'用户查询',2,1,'',NULL,'F','system:user:query',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(7,'用户新增',2,2,'',NULL,'F','system:user:add',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(8,'用户修改',2,3,'',NULL,'F','system:user:edit',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(9,'用户删除',2,4,'',NULL,'F','system:user:delete',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(10,'角色查询',3,1,'',NULL,'F','system:role:query',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(11,'角色新增',3,2,'',NULL,'F','system:role:add',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(12,'角色修改',3,3,'',NULL,'F','system:role:edit',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(13,'角色删除',3,4,'',NULL,'F','system:role:delete',NULL,1,'2025-12-27 15:24:55','2026-01-11 14:10:12'),(14,'系统管理',0,1,'/system','Layout','M','system:manage','el-icon-setting',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(15,'用户管理',1,1,'user','system/user/index','C','user:view','el-icon-user',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(16,'部门管理',1,2,'dept','system/dept/index','C','dept:view','el-icon-office-building',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(17,'角色管理',1,3,'role','system/role/index','C','role:view','el-icon-user-solid',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(18,'菜单管理',1,4,'menu','system/menu/index','C','menu:view','el-icon-menu',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(19,'数据看板',0,2,'/dashboard','dashboard/index','C','dashboard:view','el-icon-data-line',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(20,'流程审批',0,3,'/process','process/index','C','process:view','el-icon-document-checked',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(21,'文件共享',0,4,'/file','file/index','C','file:view','el-icon-folder',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(22,'个人中心',0,5,'/profile','profile/index','C','profile:view','el-icon-user',0,'2026-01-05 15:35:12','2026-01-05 15:35:12'),(23,'数据分析权限',0,6,'dashboard-enhanced','dashboard/EnhancedDashboard','C','dashboard:analysis','el-icon-data-analysis',0,'2026-01-11 14:05:40','2026-01-11 14:21:08'),(24,'角色编辑权限',0,7,'role-permission','system/role/RolePermission','C','role:edit','el-icon-edit',0,'2026-01-11 14:05:40','2026-01-11 14:21:08'),(25,'用户编辑权限',0,8,'user-role','system/user/UserRole','C','user:edit','el-icon-edit',0,'2026-01-11 14:05:40','2026-01-11 14:21:08'),(26,'内部沟通',0,5,'/main/chat','views/chat/ChatView.vue','C','chat:view','el-icon-chat-dot-round',0,'2026-01-27 11:20:48','2026-01-27 11:20:48');
/*!40000 ALTER TABLE `sys_menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_notice`
--

DROP TABLE IF EXISTS `sys_notice`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_notice` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '公告标题',
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '公告内容(富文本)',
  `publisher_id` bigint(20) NOT NULL COMMENT '发布人ID',
  `priority` tinyint(4) DEFAULT '1' COMMENT '优先级 1:普通 2:重要 3:紧急',
  `status` tinyint(4) DEFAULT '1' COMMENT '状态 1:显示 0:隐藏',
  `read_count` int(11) DEFAULT '0' COMMENT '阅读次数',
  `publish_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `expire_time` datetime DEFAULT NULL COMMENT '过期时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_notice`
--

LOCK TABLES `sys_notice` WRITE;
/*!40000 ALTER TABLE `sys_notice` DISABLE KEYS */;
/*!40000 ALTER TABLE `sys_notice` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_role`
--

DROP TABLE IF EXISTS `sys_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_role` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '角色ID',
  `role_name` varchar(50) NOT NULL COMMENT '角色名称',
  `role_key` varchar(50) NOT NULL COMMENT '角色权限字符串',
  `description` varchar(255) DEFAULT NULL COMMENT '角色描述',
  `status` tinyint(4) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_key` (`role_key`),
  KEY `idx_role_key` (`role_key`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COMMENT='角色表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_role`
--

LOCK TABLES `sys_role` WRITE;
/*!40000 ALTER TABLE `sys_role` DISABLE KEYS */;
INSERT INTO `sys_role` VALUES (1,'超级管理员','admin','拥有所有权限',0,'2025-12-27 15:24:45','2025-12-27 15:24:45'),(2,'部门经理','manager','部门管理权限',0,'2025-12-27 15:24:45','2025-12-27 15:24:45'),(3,'普通员工','employee','普通员工权限',0,'2025-12-27 15:24:45','2025-12-27 15:24:45');
/*!40000 ALTER TABLE `sys_role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_role_menu`
--

DROP TABLE IF EXISTS `sys_role_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_role_menu` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `role_id` bigint(20) NOT NULL COMMENT '角色ID',
  `menu_id` bigint(20) NOT NULL COMMENT '菜单ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_role_menu` (`role_id`,`menu_id`),
  KEY `idx_role_id` (`role_id`),
  KEY `idx_menu_id` (`menu_id`)
) ENGINE=InnoDB AUTO_INCREMENT=108 DEFAULT CHARSET=utf8mb4 COMMENT='角色和菜单关联表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_role_menu`
--

LOCK TABLES `sys_role_menu` WRITE;
/*!40000 ALTER TABLE `sys_role_menu` DISABLE KEYS */;
INSERT INTO `sys_role_menu` VALUES (79,1,14,'2026-01-05 20:33:42'),(80,1,15,'2026-01-05 20:33:42'),(81,1,16,'2026-01-05 20:33:42'),(82,1,17,'2026-01-05 20:33:42'),(83,1,18,'2026-01-05 20:33:42'),(84,1,19,'2026-01-05 20:33:42'),(85,1,20,'2026-01-05 20:33:42'),(86,1,21,'2026-01-05 20:33:42'),(87,1,22,'2026-01-05 20:33:42'),(94,2,15,'2026-01-05 20:33:49'),(95,2,16,'2026-01-05 20:33:49'),(96,2,19,'2026-01-05 20:33:49'),(97,2,20,'2026-01-05 20:33:49'),(98,2,21,'2026-01-05 20:33:49'),(99,2,22,'2026-01-05 20:33:49'),(100,3,21,'2026-01-05 20:33:58'),(101,3,22,'2026-01-05 20:33:58'),(102,1,23,'2026-01-11 14:10:12'),(103,1,24,'2026-01-11 14:10:12'),(104,1,25,'2026-01-11 14:10:12'),(105,1,26,'2026-01-27 11:20:48'),(106,2,26,'2026-01-27 11:20:48'),(107,3,26,'2026-01-27 11:20:49');
/*!40000 ALTER TABLE `sys_role_menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_role_menu_backup`
--

DROP TABLE IF EXISTS `sys_role_menu_backup`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_role_menu_backup` (
  `id` bigint(20) NOT NULL DEFAULT '0' COMMENT '主键ID',
  `role_id` bigint(20) NOT NULL COMMENT '角色ID',
  `menu_id` bigint(20) NOT NULL COMMENT '菜单ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_role_menu_backup`
--

LOCK TABLES `sys_role_menu_backup` WRITE;
/*!40000 ALTER TABLE `sys_role_menu_backup` DISABLE KEYS */;
INSERT INTO `sys_role_menu_backup` VALUES (1,1,1,'2025-12-27 15:25:32'),(2,1,2,'2025-12-27 15:25:32'),(3,1,3,'2025-12-27 15:25:32'),(4,1,4,'2025-12-27 15:25:32'),(5,1,5,'2025-12-27 15:25:32'),(6,1,6,'2025-12-27 15:25:32'),(7,1,7,'2025-12-27 15:25:32'),(8,1,8,'2025-12-27 15:25:32'),(9,1,9,'2025-12-27 15:25:32'),(10,1,10,'2025-12-27 15:25:32'),(11,1,11,'2025-12-27 15:25:32'),(12,1,12,'2025-12-27 15:25:32'),(13,1,13,'2025-12-27 15:25:32'),(22,1,14,'2026-01-05 17:21:10'),(23,1,15,'2026-01-05 17:21:10'),(24,1,16,'2026-01-05 17:21:10'),(25,1,17,'2026-01-05 17:21:10'),(26,1,18,'2026-01-05 17:21:10'),(27,1,19,'2026-01-05 17:21:10'),(28,1,20,'2026-01-05 17:21:10'),(29,1,21,'2026-01-05 17:21:10'),(30,1,22,'2026-01-05 17:21:10'),(48,3,21,'2026-01-05 17:43:32'),(49,3,22,'2026-01-05 17:43:32'),(50,2,15,'2026-01-05 20:16:58'),(51,2,16,'2026-01-05 20:16:58'),(52,2,19,'2026-01-05 20:16:58'),(53,2,20,'2026-01-05 20:16:58'),(54,2,21,'2026-01-05 20:16:58'),(55,2,22,'2026-01-05 20:16:58');
/*!40000 ALTER TABLE `sys_role_menu_backup` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_user`
--

DROP TABLE IF EXISTS `sys_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_user` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `nick_name` varchar(50) DEFAULT NULL COMMENT '用户昵称',
  `email` varchar(50) DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号码',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像',
  `status` tinyint(4) DEFAULT '0' COMMENT '状态（0正常 1禁用）',
  `dept_id` bigint(20) DEFAULT NULL COMMENT '部门ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `leave_time` datetime DEFAULT NULL COMMENT '离职时间',
  `leave_reason` varchar(500) DEFAULT NULL COMMENT '离职原因',
  `is_left` tinyint(4) DEFAULT '0' COMMENT '是否已离职：0-在职，1-已离职',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `idx_username` (`username`),
  KEY `idx_dept_id` (`dept_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_user`
--

LOCK TABLES `sys_user` WRITE;
/*!40000 ALTER TABLE `sys_user` DISABLE KEYS */;
INSERT INTO `sys_user` VALUES (1,'admin','$2a$10$6XTTkFFjmEp2Goy2oxwsSuhU8jAOmvfijoXoKyq7DtBKChGKrIoIO','系统管理员','admin@hr.com','13800138000',NULL,0,1,'2025-12-27 15:24:35','2026-01-10 18:21:02',NULL,NULL,0),(2,'zhangsan','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','张三(已离职)(已离职)','zhangsan@hr.com','13800138001',NULL,1,2,'2025-12-27 15:24:35','2026-01-05 14:12:24','2025-12-17 17:52:29',NULL,1),(3,'lisi','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','李四(已离职)(已离职)','lisi@hr.com','13800138002',NULL,1,3,'2025-12-27 15:24:35','2026-01-05 14:12:24','2025-12-17 17:52:29',NULL,1),(4,'wangwu','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','王五','wangwu@hr.com','13800138003',NULL,0,5,'2026-01-01 16:41:21','2026-01-05 14:12:24',NULL,NULL,0),(5,'zhaoliu','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','赵六','zhaoliu@hr.com','13800138004',NULL,0,6,'2026-01-01 16:41:21','2026-01-05 14:12:24',NULL,NULL,0),(6,'qianqi','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','钱七','qianqi@hr.com','13800138005',NULL,0,7,'2026-01-01 16:41:21','2026-01-05 14:12:24',NULL,NULL,0),(7,'sunba','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','孙八','sunba@hr.com','13800138006',NULL,0,8,'2026-01-01 16:41:21','2026-01-05 14:12:24',NULL,NULL,0),(8,'zhoujiu','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','周九','zhoujiu@hr.com','13800138007',NULL,0,9,'2026-01-01 16:41:21','2026-01-05 14:12:24',NULL,NULL,0),(9,'leave_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','王五_离职','leave01@hr.com','13800139001',NULL,1,2,'2025-11-02 17:52:38','2026-01-05 14:12:24','2025-12-27 17:52:38',NULL,1),(10,'leave_02','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','赵六_离职','leave02@hr.com','13800139002',NULL,1,3,'2025-10-03 17:52:38','2026-01-05 14:12:24','2025-12-29 17:52:38',NULL,1),(11,'leave_03','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','钱七_离职','leave03@hr.com','13800139003',NULL,1,4,'2025-09-03 17:52:38','2026-01-05 14:12:24','2025-12-31 17:52:38',NULL,1),(12,'leave_04','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','孙八_离职','leave04@hr.com','13800139004',NULL,1,2,'2025-09-23 17:52:48','2026-01-05 14:12:24','2025-12-12 17:52:48',NULL,1),(13,'leave_05','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','周九_离职','leave05@hr.com','13800139005',NULL,1,3,'2025-08-24 17:52:48','2026-01-05 14:12:24','2025-12-17 17:52:48',NULL,1),(14,'leave_06','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','吴十_离职','leave06@hr.com','13800139006',NULL,1,4,'2025-08-04 17:52:48','2026-01-05 14:12:24','2025-12-22 17:52:48',NULL,1),(15,'leave_07','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','郑十一_离职','leave07@hr.com','13800139007',NULL,1,2,'2025-07-25 17:52:48','2026-01-05 14:12:24','2025-12-07 17:52:48',NULL,1),(16,'leave_12_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','十二月离职01','leave1201@hr.com','13800139101',NULL,1,3,'2024-06-01 00:00:00','2026-01-05 14:12:24','2025-12-27 17:52:57',NULL,1),(17,'leave_12_02','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','十二月离职02','leave1202@hr.com','13800139102',NULL,1,4,'2024-05-01 00:00:00','2026-01-05 14:12:24','2025-12-22 17:52:57',NULL,1),(18,'leave_11_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','十一月离职01','leave1101@hr.com','13800139103',NULL,1,2,'2024-04-01 00:00:00','2026-01-05 14:12:24','2024-11-15 10:00:00',NULL,1),(19,'leave_11_02','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','十一月离职02','leave1102@hr.com','13800139104',NULL,1,3,'2024-03-01 00:00:00','2026-01-05 14:12:24','2024-11-25 14:30:00',NULL,1),(20,'leave_10_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','十月离职01','leave1001@hr.com','13800139105',NULL,1,4,'2024-02-01 00:00:00','2026-01-05 14:12:24','2024-10-10 09:00:00',NULL,1),(21,'leave_10_02','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','十月离职02','leave1002@hr.com','13800139106',NULL,1,2,'2024-01-01 00:00:00','2026-01-05 14:12:24','2024-10-20 16:00:00',NULL,1),(22,'leave_09_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','九月离职01','leave0901@hr.com','13800139107',NULL,1,3,'2023-12-01 00:00:00','2026-01-05 14:12:24','2024-09-05 11:00:00',NULL,1),(23,'leave_09_02','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','九月离职02','leave0902@hr.com','13800139108',NULL,1,4,'2023-11-01 00:00:00','2026-01-05 14:12:24','2024-09-18 13:20:00',NULL,1),(24,'leave_08_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','八月离职01','leave0801@hr.com','13800139109',NULL,1,2,'2023-10-01 00:00:00','2026-01-05 14:12:24','2024-08-12 15:30:00',NULL,1),(25,'leave_07_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','七月离职01','leave0701@hr.com','13800139110',NULL,1,3,'2023-09-01 00:00:00','2026-01-05 14:12:24','2024-07-22 10:15:00',NULL,1),(26,'leave_06_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','六月离职01','leave0601@hr.com','13800139111',NULL,1,4,'2023-08-01 00:00:00','2026-01-05 14:12:24','2024-06-30 17:00:00',NULL,1),(27,'active_01','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工01','active01@hr.com','13800139201',NULL,0,2,'2025-12-22 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(28,'active_02','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工02','active02@hr.com','13800139202',NULL,0,2,'2025-12-12 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(29,'active_03','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工03','active03@hr.com','13800139203',NULL,0,3,'2025-12-02 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(30,'active_04','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工04','active04@hr.com','13800139204',NULL,0,3,'2025-11-17 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(31,'active_05','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工05','active05@hr.com','13800139205',NULL,0,4,'2025-11-02 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(32,'active_06','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工06','active06@hr.com','13800139206',NULL,0,4,'2025-10-03 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(33,'active_07','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工07','active07@hr.com','13800139207',NULL,0,2,'2025-09-03 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(34,'active_08','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','在职员工08','active08@hr.com','13800139208',NULL,0,3,'2025-08-04 17:54:27','2026-01-05 14:12:24',NULL,NULL,0),(35,'testuser1','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','测试用户1','test1@hr.com','13800000001',NULL,0,2,'2026-01-02 17:07:26','2026-01-05 14:12:24',NULL,NULL,0),(36,'testuser2','$2a$10$A1fD6VH9A/7buLHkHAmtlugnoYyjnveOHAXqi0iRhqxV77YjaMMhe','测试用户2','test2@hr.com','13800000002',NULL,0,3,'2026-01-02 17:07:26','2026-01-05 14:12:24',NULL,NULL,0),(38,'testuser3','$2a$10$eUPGzEbgevd/Ahk6gEdFs.71/BE22FUpbJ01l7xzSVEJkHcc8jmXa','测试用户3','testuser3@hr.com',NULL,NULL,0,8,'2026-01-10 22:21:07','2026-01-10 22:21:07',NULL,NULL,0);
/*!40000 ALTER TABLE `sys_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_user_role`
--

DROP TABLE IF EXISTS `sys_user_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sys_user_role` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `role_id` bigint(20) NOT NULL COMMENT '角色ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_role` (`user_id`,`role_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_role_id` (`role_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COMMENT='用户和角色关联表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_user_role`
--

LOCK TABLES `sys_user_role` WRITE;
/*!40000 ALTER TABLE `sys_user_role` DISABLE KEYS */;
INSERT INTO `sys_user_role` VALUES (1,1,1,'2025-12-27 15:25:19'),(2,2,2,'2025-12-27 15:25:19'),(3,3,3,'2025-12-27 15:25:19'),(4,4,2,'2026-01-01 16:41:31'),(5,5,3,'2026-01-01 16:41:31'),(6,6,3,'2026-01-01 16:41:31'),(7,7,2,'2026-01-01 16:41:31'),(8,8,3,'2026-01-01 16:41:31');
/*!40000 ALTER TABLE `sys_user_role` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-01 18:04:50

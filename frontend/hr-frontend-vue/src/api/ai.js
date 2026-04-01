import request from '@/utils/request'

const aiApi = {
  /**
   * 发送AI查询
   * @param {Object} data - 查询数据
   * @param {string} data.query - 查询内容
   * @param {string} data.queryType - 查询类型
   * @param {string} [data.context] - 上下文信息
   * @param {number} [data.userId] - 关联用户ID
   * @param {number} [data.deptId] - 关联部门ID
   * @param {number} [data.fileId] - 关联文件ID
   * @param {number} [data.chatId] - 关联聊天ID
   * @returns {Promise} - 查询结果
   */
  sendQuery(data) {
    return request({
      url: '/ai/query',
      method: 'post',
      data
    })
  },

  /**
   * 获取AI助手权限
   * @returns {Promise} - 权限列表
   */
  getPermissions() {
    return request({
      url: '/ai/permissions',
      method: 'get'
    })
  }
}

export default aiApi

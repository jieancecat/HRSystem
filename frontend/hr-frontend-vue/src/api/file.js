import request from '@/utils/request'

export const fileApi = {
    // 获取文件列表 - 修复响应处理
    getFileList(params) {
        return request.get('/file/list', { params }).then(response => {
            console.log('文件列表响应:', response)

            // 处理不同的响应结构
            if (response && response.code === 200) {
                // 标准Result格式：{code:200, data:{records:[], total:0}}
                return response.data || { records: [], total: 0 }
            } else if (response && response.records !== undefined) {
                // 直接返回分页数据格式：{records:[], total:0}
                return response
            } else if (response && response.data) {
                // 其他可能的格式
                return response.data
            }

            // 默认返回空数据
            return { records: [], total: 0 }
        }).catch(error => {
            console.error('获取文件列表失败:', error)
            return { records: [], total: 0 }
        })
    },

    // 上传文件
    uploadFile(formData) {
        return request.post('/file/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }).then(response => {
            console.log('文件上传原始响应:', response)

            // 确保返回统一格式
            if (response && response.code === 200) {
                // 标准Result格式：{code:200, data:{id:1,...}}
                return response.data || response
            } else if (response && response.id) {
                // 直接返回文件对象
                return response
            } else if (response && response.data) {
                // 其他格式
                return response.data
            }

            return response
        }).catch(error => {
            console.error('文件上传失败:', error)
            // 返回统一的错误格式
            return {
                error: true,
                message: error.message || '上传失败',
                data: error.response?.data
            }
        })
    },

    // 下载文件 - 修复错误处理
    downloadFile(id) {
        return request.get(`/file/download/${id}`, {
            responseType: 'blob',
            timeout: 30000 // 增加超时时间
        }).then(response => {
            console.log('下载文件响应:', response)

            // 从响应头获取文件名
            const contentDisposition = response.headers['content-disposition'];
            let fileName = 'download';

            if (contentDisposition) {
                const match = contentDisposition.match(/filename="?([^"]+)"?/);
                if (match && match[1]) {
                    fileName = decodeURIComponent(match[1]);
                }
            }

            // 创建下载链接
            const url = window.URL.createObjectURL(new Blob([response]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            return response;
        }).catch(error => {
            console.error('下载文件失败:', error);
            // 尝试从错误响应中获取消息
            if (error.response && error.response.data) {
                return Promise.reject(new Error(error.response.data.message || '下载失败'));
            }
            return Promise.reject(error);
        });
    },

    // 预览文件 - 修复错误处理
    previewFile(id) {
        return request.get(`/file/preview/${id}`, {
            responseType: 'blob',
            timeout: 30000
        }).then(response => {
            console.log('预览文件响应:', response);

            // 检查响应状态
            if (response.status === 404) {
                throw new Error('文件不存在');
            }
            if (response.status === 403) {
                throw new Error('没有权限预览此文件');
            }
            if (response.status >= 500) {
                throw new Error('服务器内部错误');
            }

            // 获取文件类型
            const contentType = response.headers['content-type'] || 'application/octet-stream';

            // 创建Blob对象
            const blob = new Blob([response], { type: contentType });
            const url = window.URL.createObjectURL(blob);

            // 在新窗口打开
            const previewWindow = window.open(url, '_blank');

            // 如果被浏览器阻止，尝试直接下载
            if (!previewWindow) {
                console.warn('预览窗口被阻止，尝试下载');
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('target', '_blank');
                document.body.appendChild(link);
                link.click();
                link.remove();
            }

            return response;
        }).catch(error => {
            console.error('预览文件失败:', error);
            // 尝试从错误响应中获取消息
            if (error.response && error.response.data) {
                // 如果是blob响应，尝试读取
                if (error.response.data instanceof Blob) {
                    return error.response.data.text().then(text => {
                        let errorMsg = '预览失败';
                        try {
                            const errorData = JSON.parse(text);
                            errorMsg = errorData.message || errorData.msg || errorMsg;
                        } catch (e) {
                            errorMsg = text || errorMsg;
                        }
                        return Promise.reject(new Error(errorMsg));
                    });
                }
                return Promise.reject(new Error(error.response.data.message || '预览失败'));
            }
            return Promise.reject(error);
        });
    },

    // 获取文件统计
    getFileStatistics() {
        return request.get('/file/statistics').then(response => {
            console.log('文件统计响应:', response)

            if (response && response.code === 200) {
                return response.data || []
            } else if (Array.isArray(response)) {
                return response
            }

            return []
        }).catch(error => {
            console.error('获取文件统计失败:', error)
            return []
        })
    },

    // 获取我上传的文件
    getMyUploads() {
        return request.get('/file/my-uploads').then(response => {
            console.log('我上传的文件响应:', response)

            if (response && response.code === 200) {
                return response.data || []
            } else if (Array.isArray(response)) {
                return response
            }

            return []
        })
    },

    // 更新文件信息
    updateFile(id, data) {
        return request.put(`/file/${id}`, data).then(response => {
            console.log('更新文件响应:', response)

            if (response && response.code === 200) {
                return response.data || true
            }

            return response
        })
    },

    // 删除文件
    deleteFile(id) {
        return request.delete(`/file/${id}`).then(response => {
            console.log('删除文件响应:', response)

            if (response && response.code === 200) {
                return response.data || true
            }

            return response
        })
    },

    // 检查上传路径
    checkUploadPath() {
        return request.get('/file/check-upload-path').then(response => {
            console.log('上传路径检查响应:', response)

            if (response && response.code === 200) {
                return response.data
            }

            return response
        })
    },

    // 检查文件位置
    checkFileLocation(id) {
        return request.get(`/file/check-file/${id}`).then(response => {
            console.log('文件位置检查响应:', response)
            return response
        })
    }
}

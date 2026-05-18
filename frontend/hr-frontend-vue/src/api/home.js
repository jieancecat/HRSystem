import request from '@/utils/request'

export function getHomePageData() {
  return request({
    url: '/home/data',
    method: 'get'
  })
}

export function getHomeStats() {
  return request({
    url: '/home/stats',
    method: 'get'
  })
}

export function getTodoList(userId) {
  return request({
    url: '/todo/pending',
    method: 'get',
    params: { userId }
  })
}

export function getAllTodos(userId) {
  return request({
    url: '/todo/all',
    method: 'get',
    params: { userId }
  })
}

export function createTodo(data) {
  return request({
    url: '/todo',
    method: 'post',
    data
  })
}

export function updateTodo(data) {
  return request({
    url: '/todo',
    method: 'put',
    data
  })
}

export function deleteTodo(id) {
  return request({
    url: `/todo/${id}`,
    method: 'delete'
  })
}

export function completeTodo(id) {
  return request({
    url: `/todo/${id}/complete`,
    method: 'post'
  })
}
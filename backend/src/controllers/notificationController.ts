import { Request, Response } from "express"
import { prisma } from "../index.js"

// Get user notifications
export const getNotifications = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50
    })

    res.json({
      success: true,
      data: notifications
    })
  } catch (error) {
    console.error("Get notifications error:", error)
    res.status(500).json({
      success: false,
      error: "Failed to fetch notifications"
    })
  }
}

// Mark notification as read
export const markAsRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.user!.id

    const notification = await prisma.notification.update({
      where: { 
        id,
        userId 
      },
      data: { isRead: true }
    })

    res.json({
      success: true,
      data: notification
    })
  } catch (error) {
    console.error("Mark as read error:", error)
    res.status(500).json({
      success: false,
      error: "Failed to mark notification as read"
    })
  }
}

// Mark all notifications as read
export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id

    await prisma.notification.updateMany({
      where: { 
        userId,
        isRead: false 
      },
      data: { isRead: true }
    })

    res.json({
      success: true,
      message: "All notifications marked as read"
    })
  } catch (error) {
    console.error("Mark all as read error:", error)
    res.status(500).json({
      success: false,
      error: "Failed to mark all notifications as read"
    })
  }
}

// Delete notification
export const deleteNotification = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.user!.id

    await prisma.notification.delete({
      where: { 
        id,
        userId 
      }
    })

    res.json({
      success: true,
      message: "Notification deleted"
    })
  } catch (error) {
    console.error("Delete notification error:", error)
    res.status(500).json({
      success: false,
      error: "Failed to delete notification"
    })
  }
}

// Create notification (internal use)
export const createNotification = async (
  userId: string,
  type: string,
  title: string,
  content?: string,
  data?: any
) => {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        content,
        data: data || {}
      }
    })
  } catch (error) {
    console.error("Create notification error:", error)
  }
}
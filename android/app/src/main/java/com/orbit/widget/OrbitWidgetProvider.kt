/**
 * Orbit Android Widget Provider
 * 
 * Native Android widget with real-time photo updates,
 * multiple sizes, image caching, low battery usage.
 */

package com.orbit.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.widget.RemoteViews
import kotlinx.coroutines.*
import java.net.URL

class OrbitWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        when (intent.action) {
            ACTION_REFRESH -> {
                val appWidgetManager = AppWidgetManager.getInstance(context)
                val appWidgetId = intent.getIntExtra(
                    AppWidgetManager.EXTRA_APPWIDGET_ID,
                    AppWidgetManager.INVALID_APPWIDGET_ID
                )
                if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                    updateWidget(context, appWidgetManager, appWidgetId)
                }
            }
            ACTION_NEW_PHOTO -> {
                // Triggered by FCM when new photo arrives
                val imageUrl = intent.getStringExtra(EXTRA_IMAGE_URL)
                val senderName = intent.getStringExtra(EXTRA_SENDER_NAME)
                val appWidgetManager = AppWidgetManager.getInstance(context)
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                
                // Save latest photo info
                prefs.edit().apply {
                    putString(KEY_LATEST_IMAGE_URL, imageUrl)
                    putString(KEY_LATEST_SENDER, senderName)
                    putLong(KEY_LATEST_TIMESTAMP, System.currentTimeMillis())
                    apply()
                }
                
                // Update all widgets
                val widgetIds = intent.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS)
                widgetIds?.forEach { id ->
                    updateWidget(context, appWidgetManager, id)
                }
            }
        }
    }

    private fun updateWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val imageUrl = prefs.getString(KEY_LATEST_IMAGE_URL, null)
        val senderName = prefs.getString(KEY_LATEST_SENDER, null)
        val widgetStyle = prefs.getString(KEY_WIDGET_STYLE, "minimal_square")

        val views = when (widgetStyle) {
            "polaroid" -> RemoteViews(context.packageName, R.layout.widget_polaroid)
            "circular" -> RemoteViews(context.packageName, R.layout.widget_circular)
            "black_minimal" -> RemoteViews(context.packageName, R.layout.widget_black)
            else -> RemoteViews(context.packageName, R.layout.widget_minimal)
        }

        // Load image asynchronously
        if (imageUrl != null) {
            CoroutineScope(Dispatchers.IO).launch {
                try {
                    val bitmap = loadImageFromUrl(imageUrl)
                    if (bitmap != null) {
                        views.setImageViewBitmap(R.id.widget_image, bitmap)
                        
                        if (senderName != null) {
                            views.setTextViewText(R.id.widget_sender, senderName)
                        }
                        
                        appWidgetManager.updateAppWidget(appWidgetId, views)
                    }
                } catch (e: Exception) {
                    // Use cached image or placeholder
                    views.setImageViewResource(R.id.widget_image, R.drawable.widget_placeholder)
                    appWidgetManager.updateAppWidget(appWidgetId, views)
                }
            }
        } else {
            // Empty state
            views.setImageViewResource(R.id.widget_image, R.drawable.widget_placeholder)
            views.setTextViewText(R.id.widget_sender, "Waiting for photos...")
        }

        // Click to open app
        val openAppIntent = Intent(context, Class.forName("com.orbit.widget.MainActivity"))
        val pendingIntent = PendingIntent.getActivity(
            context, 0, openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_container, pendingIntent)

        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    private fun loadImageFromUrl(url: String): Bitmap? {
        return try {
            val connection = URL(url).openConnection()
            connection.connectTimeout = 5000
            connection.readTimeout = 5000
            val inputStream = connection.getInputStream()
            BitmapFactory.decodeStream(inputStream)
        } catch (e: Exception) {
            null
        }
    }

    companion object {
        const val ACTION_REFRESH = "com.orbit.widget.ACTION_REFRESH"
        const val ACTION_NEW_PHOTO = "com.orbit.widget.ACTION_NEW_PHOTO"
        const val EXTRA_IMAGE_URL = "extra_image_url"
        const val EXTRA_SENDER_NAME = "extra_sender_name"
        const val PREFS_NAME = "orbit_widget_prefs"
        const val KEY_LATEST_IMAGE_URL = "latest_image_url"
        const val KEY_LATEST_SENDER = "latest_sender"
        const val KEY_LATEST_TIMESTAMP = "latest_timestamp"
        const val KEY_WIDGET_STYLE = "widget_style"
    }
}

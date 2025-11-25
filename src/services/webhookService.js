export const sendSensorDataToWebhook = async (webhookURL, sensorData) => {
  try {
    const response = await fetch(webhookURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sensorData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return {
      success: true,
      status: response.status,
      statusText: response.statusText,
    };
  } catch (error) {
    console.error('Error sending data to webhook:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export const formatSensorData = (ax, ay, az, gx, gy, gz) => {
  return {
    ax: parseFloat(ax.toFixed(2)),
    ay: parseFloat(ay.toFixed(2)),
    az: parseFloat(az.toFixed(2)),
    gx: parseFloat(gx.toFixed(2)),
    gy: parseFloat(gy.toFixed(2)),
    gz: parseFloat(gz.toFixed(2)),
    timestamp: new Date().toISOString(),
  };
};


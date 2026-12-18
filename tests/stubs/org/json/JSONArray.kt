package org.json
class JSONArray {
    fun length(): Int = 0
    fun getString(index: Int): String = ""
    fun getJSONObject(index: Int): JSONObject = JSONObject()
    fun put(value: Any?): JSONArray = this
}

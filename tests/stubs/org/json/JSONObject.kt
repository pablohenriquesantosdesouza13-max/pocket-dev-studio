package org.json
class JSONObject {
    constructor()
    constructor(source: String)
    fun put(name: String, value: Any?): JSONObject = this
    fun has(name: String): Boolean = false
    fun getString(name: String): String = ""
    fun optString(name: String, fallback: String = ""): String = fallback
    fun optInt(name: String, fallback: Int = 0): Int = fallback
    fun optJSONObject(name: String): JSONObject? = null
    fun optJSONArray(name: String): JSONArray? = null
    fun opt(name: String): Any? = null
    fun optBoolean(name: String, fallback: Boolean = false): Boolean = fallback
    override fun toString(): String = "{}"
    companion object { val NULL: Any = Any() }
}
